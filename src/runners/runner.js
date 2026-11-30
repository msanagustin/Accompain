// CAMBIO 16: comprobación en segundo plano de cuestionarios abiertos por el médico.
// Este script NO se ejecuta en la web view: no hay Angular, ni Ionic Storage, ni URLSearchParams.
// Solo fetch, console, CapacitorKV y CapacitorNotifications.
// La URL y el token de REDCap NO están aquí: los guarda la app (desde environment.ts) al iniciar sesión,
// con el evento 'guardarUsuario'. Así este fichero no contiene secretos y sigue al REDCap configurado.

const CAMPOS = [
  ['control_bpi', 'BPI'], ['control_qlq', 'QLQ-C30'], ['control_sintomas', 'Síntomas'],
  ['control_mini_cog', 'Mini-Cog'], ['control_qlqbr', 'QLQ-BR23'],
  ['control_sintomasmama', 'Síntomas'], ['control_estetica', 'Valoración estética'],
  ['control_feedback', 'Feedback'], ['control_modulo', 'Cuestionario específico']
];

function leer(clave) {
  const r = CapacitorKV.get(clave);
  return r && r.value ? r.value : '';
}

async function consultar(url, token, id, formulario) {
  const params = {
    token: token, content: 'record', format: 'json', type: 'flat',
    rawOrLabel: 'raw', returnFormat: 'json',
    records: JSON.stringify(Number(id)), forms: formulario
  };
  const body = Object.keys(params)
    .map(k => encodeURIComponent(k) + '=' + encodeURIComponent(params[k]))
    .join('&');
  const resp = await fetch(url, {
    method: 'POST',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    body: body
  });
  return resp.json();
}

// CAMBIO 22: avisa si hay más mensajes sin leer que la última vez. Texto neutro, sin contenido.
async function comprobarMensajes(url, token, id) {
  const filas = await consultar(url, token, id, 'mensajes');
  const sinLeer = (Array.isArray(filas) ? filas : []).filter(m => m.mensaje_leido === '0').length;
  const previo = leer('mensajes_previo');
  CapacitorKV.set('mensajes_previo', String(sinLeer));
  if (previo !== '' && sinLeer > Number(previo)) {
    CapacitorNotifications.schedule([{
      id: 5001,
      title: 'Accompain',
      body: 'Tiene un mensaje nuevo. Entre en la aplicación para leerlo.',
      scheduleAt: new Date(Date.now() + 5000)
    }]);
  }
}

// La app guarda aquí el número de paciente (y dónde consultar) al iniciar sesión
addEventListener('guardarUsuario', (resolve, reject, args) => {
  try {
    CapacitorKV.set('record_id', String(args.id));
    CapacitorKV.set('redcap_url', String(args.url));
    CapacitorKV.set('redcap_token', String(args.token));
    resolve();
  } catch (e) { reject(e); }
});

// Al cerrar sesión se borra todo
addEventListener('borrarUsuario', (resolve, reject) => {
  try {
    CapacitorKV.remove('record_id');
    CapacitorKV.remove('redcap_url');
    CapacitorKV.remove('redcap_token');
    CapacitorKV.remove('estado_previo');
    CapacitorKV.remove('mensajes_previo');
    resolve();
  } catch (e) { reject(e); }
});

addEventListener('comprobarCuestionarios', async (resolve, reject) => {
  try {
    const id = leer('record_id');
    const url = leer('redcap_url');
    const token = leer('redcap_token');
    if (!id || !url || !token) { resolve(); return; }      // nadie ha iniciado sesión

    const datos = await consultar(url, token, id, 'control_cuestionarios');
    const fila = Array.isArray(datos) ? datos[0] : null;
    if (!fila) { console.log('Runner: sin datos de control'); resolve(); return; }

    try { await comprobarMensajes(url, token, id); } catch (e) { console.error('Runner: mensajes'); }

    // Solo cuenta si el médico ha activado el control manual (igual que quest.service.ts)
    const manual = fila.control_manual !== undefined && fila.control_manual !== '' && fila.control_manual !== '0';
    const abiertos = {};
    CAMPOS.forEach(([campo]) => { abiertos[campo] = (manual || campo === 'control_feedback') && fila[campo] === '1'; });

    const previoRaw = leer('estado_previo');
    const previo = previoRaw ? JSON.parse(previoRaw) : null;
    CapacitorKV.set('estado_previo', JSON.stringify(abiertos));

    if (previo) {                                           // la primera vez solo se guarda
      const nuevos = CAMPOS.filter(([campo]) => abiertos[campo] && !previo[campo]).map(([, n]) => n);
      console.log('Runner: comprobado, nuevos abiertos = ' + nuevos.length);
      if (nuevos.length > 0) {
        // Texto neutro (se ve en la pantalla de bloqueo): sin enfermedad ni nombre del cuestionario
        CapacitorNotifications.schedule([{
          id: 5000,
          title: 'Accompain',
          body: 'Tiene un cuestionario disponible. Entre en la aplicación para realizarlo.',
          scheduleAt: new Date(Date.now() + 5000)
        }]);
      }
    } else {
      console.log('Runner: primera comprobación, estado guardado');
    }
    resolve();
  } catch (e) {
    console.error('Runner: error ' + e);
    reject(e);
  }
});
