import { Injectable } from '@angular/core';
import { INFO_CANCER, INFO_POR_TIPO } from '../../const/info-cancer';
import { GRUPO_POR_TIPO, GRUPOS, MODULO_EORTC_POR_TIPO, GrupoConfig, CuestionarioId, TarjetaId } from '../../const/grupos-cancer';

// CAMBIO 17: consulta la configuración por grupo de cáncer (const/grupos-cancer.ts)
@Injectable({ providedIn: 'root' })
export class GrupoCancerService {
  grupoDe(tipoPrimario: any): string {
    const codigo = Number(tipoPrimario);
    return GRUPO_POR_TIPO[codigo] || 'generico';
  }
  configDe(tipoPrimario: any): GrupoConfig {
    return GRUPOS[this.grupoDe(tipoPrimario)] || GRUPOS['generico'];
  }
  tieneCuestionario(tipoPrimario: any, id: CuestionarioId): boolean {
    return this.configDe(tipoPrimario).cuestionarios.includes(id);
  }
  tieneTarjeta(tipoPrimario: any, id: TarjetaId): boolean {
    return this.configDe(tipoPrimario).tarjetas.includes(id);
  }
  // CAMBIO 20: código del módulo EORTC de este tipo ('PR25', 'CR29'...) o null si no tiene
  moduloEortc(tipo: any): string | null {
    return MODULO_EORTC_POR_TIPO[Number(tipo)] || null;
  }

  // Nombre del cáncer del paciente en minúscula, sin artículo, para usar dentro de frases
  // ("pacientes con cáncer de próstata", "diagnóstico de cáncer de colon y recto").
  // Usa EL MISMO mapa que la sección Información (const/info-cancer.ts): primero el del tipo concreto,
  // después el del grupo; si no hay ninguno (27 Otro, códigos sin mapear…), la forma genérica 'cáncer'.
  nombreCancer(tipo: any): string {
    const infoTipo = INFO_POR_TIPO[Number(tipo)];
    const infoGrupo = INFO_CANCER[this.configDe(tipo).info];
    return (infoTipo && infoTipo.nombre) || (infoGrupo && infoGrupo.nombre) || 'cáncer';
  }
}
