import { Injectable } from '@angular/core';
import { StorageService } from '../storage/storage.service';

// CAMBIO 22 (cambio 3): respuestas a medias, guardadas SOLO en este móvil hasta que se envían.
// La clave lleva el paciente, para no mezclar a dos personas que usen el mismo móvil.
@Injectable({ providedIn: 'root' })
export class DraftService {

  // A decidir con el equipo clínico: pasado este tiempo el borrador se descarta
  private readonly HORAS_CADUCIDAD = 48;
  private readonly PREFIJO = 'borrador_';

  constructor(private storage: StorageService) {}

  private async clave(cuestionario: string): Promise<string | null> {
    const id = Number(await this.storage.getString('record_id'));
    return id ? `${this.PREFIJO}${id}_${cuestionario}` : null;
  }

  async guardar(cuestionario: string, datos: any): Promise<void> {
    try {
      const k = await this.clave(cuestionario);
      if (k) {
        await this.storage.setObject(k, { guardado: Date.now(), datos });
      }
    } catch (err) {
      console.error('No se pudo guardar el borrador');
    }
  }

  async cargar(cuestionario: string): Promise<any | null> {
    try {
      const k = await this.clave(cuestionario);
      const bruto = k ? await this.storage.getObject(k) : null;
      if (typeof bruto !== 'string') {
        return null;
      }
      const b = JSON.parse(bruto);
      if ((Date.now() - b.guardado) / 3600000 > this.HORAS_CADUCIDAD) {
        await this.borrar(cuestionario);
        return null;
      }
      return b.datos;
    } catch (err) {
      return null;
    }
  }

  async borrar(cuestionario: string): Promise<void> {
    try {
      const k = await this.clave(cuestionario);
      if (k) {
        await this.storage.removeItem(k);
      }
    } catch (err) {}
  }

  async hayAlguno(): Promise<boolean> {
    try {
      const id = Number(await this.storage.getString('record_id'));
      return (await this.storage.keys()).some(k => k.startsWith(`${this.PREFIJO}${id}_`));
    } catch (err) {
      return false;
    }
  }
}
