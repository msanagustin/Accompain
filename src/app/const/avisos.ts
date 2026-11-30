// CAMBIO 10: todos los valores de los avisos, en un único sitio.
export const AVISOS = {
  hora: 10,                  // hora del aviso (formato 24 h)
  minuto: 0,
  avisarDiaAntes: true,      // aviso el día anterior a la apertura
  avisarMismoDia: true,      // aviso el día de la apertura
  recordatorioDias: 2,       // recordatorio X días después si sigue pendiente. 0 = sin recordatorio
  titulo: 'Accompain',

  // Nombres que aparecen en el aviso (se ven en la pantalla de bloqueo)
  nombres: {
    bpi: 'BPI',
    qlq: 'QLQ-C30',
    sintomas: 'Síntomas',
    qlqbr: 'QLQ-BR23',
    estetica: 'Valoración estética',
    modulo: 'Cuestionario específico'   // CAMBIO 20 (neutro: sin nombrar la enfermedad)
  },

  // Textos. 'lista' ya viene como "A, B y C"
  textoDiaAntes: (lista: string) => 'Mañana tendrá disponible en Accompain: ' + lista + '.',
  textoMismoDia: (lista: string) => 'Hoy tiene disponible en Accompain: ' + lista + '.',
  textoRecordatorio: (lista: string) => 'Recuerde completar en Accompain: ' + lista + '.',

  // Para probar: pon true y, al abrir la app en el emulador, llegará un aviso
  // pasados 'minutosPrueba' minutos. Déjalo en false para publicar.
  modoPrueba: false,
  minutosPrueba: 1
};
