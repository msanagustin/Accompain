import { Injectable } from '@angular/core';
import * as moment from 'moment';
import { AuthenticationService } from '../authentication/authentication.service';
import { DataService } from '../data/data.service';
import { PatientService } from '../patient/patient.service';
import { StorageService } from '../storage/storage.service';
import { GrupoCancerService } from '../grupo-cancer/grupo-cancer.service';
import { BloqueEortc, ItemEortc } from 'src/app/shared/eortc/modulos-eortc';
import { puntuar, Resp } from 'src/app/shared/eortc/scoring-eortc';

// CAMBIO 20: cuestionario específico EORTC (un módulo por tipo de cáncer, además del QLQ-C30).
// Guarda SOLO respuestas crudas en el instrumento repetible eortc_<mod> (mismo patrón que QLQ-BR23).
// Las puntuaciones se calculan con puntuarRegistro() cuando haga falta; nunca se guardan.
@Injectable({ providedIn: 'root' })
export class EortcService {

  id: number;
  num_modulo = 0;

  constructor(
    private dataSrvc: DataService,
    private authSrvc: AuthenticationService,
    private patientSrvc: PatientService,
    private storage: StorageService,
    private grupoSrvc: GrupoCancerService
  ) {}

  // Prefijo de los campos en REDCap: 'PR25' -> 'pr25'
  prefijo(codigo: string): string {
    return codigo.toLowerCase();
  }

  // Nombre del campo de REDCap de un ítem (convención <mod>_<nº ítem>, ver cambios_20.md 20.1)
  campo(codigo: string, bloque: BloqueEortc, item: ItemEortc): string {
    const m = this.prefijo(codigo);
    if (item.tipo === 'sino' && item.n === null) {
      return `${m}_stoma`;                      // ANL27: pregunta de estoma sin número
    }
    if (codigo === 'CR29' && bloque.condicion === 'stoma_si') {
      return `${m}_${item.n}_e`;                // CR29 con estoma: cr29_49_e … cr29_55_e
    }
    if (codigo === 'CR29' && bloque.condicion === 'stoma_no') {
      return `${m}_${item.n}_n`;                // CR29 sin estoma: cr29_49_n … cr29_54_n
    }
    return `${m}_${item.n}`;
  }

  // Datos necesarios para la pantalla: módulo del paciente, sexo ('H' | 'M' | '') y contador num_modulo
  async cargar(): Promise<{ modulo: string | null, sexo: string }> {
    const data = await this.storage.getString('record_id');
    this.id = +data;

    const paciente: any = await this.patientSrvc.getPatient(this.id).toPromise();
    const p = (Array.isArray(paciente) ? paciente[0] : paciente) || {};
    const modulo = this.grupoSrvc.moduloEortc(p.tipo_primario);
    const sexo = (p.sexo === 'H' || p.sexo === 'M') ? p.sexo : '';

    const usuario: any = await this.authSrvc.getUser(this.id).toPromise();
    const num = usuario && usuario[0] ? usuario[0].num_modulo : '';
    this.num_modulo = (num === undefined || num === null || num === '') ? 0 : +num;

    return { modulo, sexo };
  }

  // respuestas: { [campo REDCap]: valor }
  async enviar(codigo: string, respuestas: { [campo: string]: number }): Promise<void> {
    const m = this.prefijo(codigo);
    const elem: any = {
      record_id: this.id,
      redcap_repeat_instrument: `eortc_${m}`,
      redcap_repeat_instance: this.num_modulo + 1,
      [`fecha_${m}`]: moment().format('YYYY-MM-DD'),
      [`eortc_${m}_complete`]: '2'
    };
    Object.keys(respuestas).forEach(k => elem[k] = respuestas[k]);

    // 1) Se envía el cuestionario. Si falla, se lanza el error y NO se sigue (igual que CAMBIO 2).
    const peticion = this.dataSrvc.import([elem]);
    // Cuerpo exacto que sale hacia REDCap (import() lo acaba de construir), sin el token
    const cuerpoEnviado = this.ocultarToken(this.dataSrvc.body_import.toString());
    let res: any;
    try {
      res = await peticion.toPromise();
    } catch (err) {
      this.logFallo(elem, cuerpoEnviado, err.status, err.statusText, err.error);
      throw err;
    }
    if (res && res.error) {
      this.logFallo(elem, cuerpoEnviado, 200, 'OK', res);
      throw new Error(res.error);
    }

    // 2) Ya está guardado: se avanza el contador
    this.num_modulo++;

    // 3) Contador en REDCap. Si falla, el cuestionario ya está guardado: solo se anota.
    try {
      await this.dataSrvc.import([{ record_id: this.id, num_modulo: this.num_modulo }]).toPromise();
    } catch (err) {
      console.error('No se pudo actualizar el contador num_modulo:', err);
    }
  }

  // ---------- diagnóstico de errores de guardado ----------
  private ocultarToken(cuerpo: string): string {
    const p = new URLSearchParams(cuerpo);
    if (p.has('token')) {
      p.set('token', '***');
    }
    return decodeURIComponent(p.toString().replace(/\+/g, ' '));
  }

  private logFallo(elem: any, cuerpoEnviado: string, status: any, statusText: any, respuesta: any): void {
    const campos = Object.keys(elem);
    console.log('[EORTC] ❌ Fallo al guardar en REDCap');
    console.log('[EORTC] Respuesta REDCap -> status:', status, '| statusText:', statusText);
    console.log('[EORTC] Respuesta REDCap -> cuerpo:', typeof respuesta === 'string' ? respuesta : JSON.stringify(respuesta));
    console.log('[EORTC] Campos enviados (' + campos.length + '):', campos.join(', '));
    console.log('[EORTC] JSON enviado (data):', JSON.stringify([elem]));
    console.log('[EORTC] Cuerpo completo enviado (token oculto):', cuerpoEnviado);
  }

  // Puntuación (para exportación/visualización) a partir de un registro exportado de REDCap.
  // CR29: los ítems 49-54 se leen de _e o _n según cr29_48 (1 = Sí, con estoma) y 55 de cr29_55_e.
  puntuarRegistro(codigo: string, registro: any, sexo?: string): { [cod: string]: number | null } {
    const m = this.prefijo(codigo);
    const r: Resp = {};
    const num = (v: any) => (v === undefined || v === null || v === '') ? undefined : +v;

    Object.keys(registro).forEach(k => {
      const coincide = k.match(new RegExp(`^${m}_(\\d+)$`));
      if (coincide) {
        r[+coincide[1]] = num(registro[k]);
      }
    });

    let stoma: boolean | undefined;
    if (codigo === 'CR29') {
      const s = num(registro.cr29_48);
      stoma = s === 1 ? true : s === 2 ? false : undefined;
      if (stoma !== undefined) {
        const suf = stoma ? 'e' : 'n';
        for (let n = 49; n <= 54; n++) {
          r[n] = num(registro[`cr29_${n}_${suf}`]);
        }
        r[55] = stoma ? num(registro.cr29_55_e) : undefined;
      }
    } else if (codigo === 'ANL27') {
      const s = num(registro.anl27_stoma);
      stoma = s === 1 ? true : s === 2 ? false : undefined;
    }

    const sx = (sexo === 'H' || sexo === 'M') ? sexo : undefined;
    return puntuar(codigo, r, { stoma, sexo: sx as any });
  }
}
