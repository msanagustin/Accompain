// CAMBIO 17: configuración por grupo de cáncer. ÚNICO sitio que decide, según `tipo_primario`
// (REDCap, instrumento Paciente), a qué grupo pertenece el paciente y qué ve.
export type CuestionarioId = 'bpi' | 'qlq' | 'sintomas' | 'minicog' | 'qlqbr' | 'sintomasmama' | 'estetica' | 'feedback';
export type TarjetaId = 'informacion' | 'dieta_ejercicio' | 'diario';

export interface GrupoConfig {
  info: string;                       // clave en INFO_CANCER
  cuestionarios: CuestionarioId[];    // qué cuestionarios ve este grupo
  tarjetas: TarjetaId[];              // tarjetas del menú principal
}

// código de `tipo_primario` en REDCap -> grupo.
// Cualquier código que no esté aquí -> 'generico'.
export const GRUPO_POR_TIPO: { [codigo: number]: string } = {
  8: 'mama',
  11: 'prostata',
  12: 'pulmon',
  3: 'digestivo',    // colon y recto
  7: 'digestivo',    // hígado
  10: 'digestivo',   // páncreas
  28: 'digestivo'    // canal anal (opción NUEVA en REDCap, ver cambios_17.md, 17.0)
};

const TARJETAS_BASE: TarjetaId[] = ['informacion', 'dieta_ejercicio', 'diario'];

// Cuestionarios ACTUALES, copiados de quest.page.html:
// - no mama: BPI, QLQ-C30, Síntomas (CTCAE), Mini-Cog
// - mama:    BPI, Síntomas mama (CTCAE), QLQ-BR23, Valoración estética, Mini-Cog
// (el cuestionario de Usabilidad/feedback no depende del tipo: lo ven todos y no se controla desde aquí)
const CUEST_GENERAL: CuestionarioId[] = ['bpi', 'qlq', 'sintomas', 'minicog'];
const CUEST_MAMA: CuestionarioId[] = ['bpi', 'sintomasmama', 'qlqbr', 'estetica', 'minicog'];

export const GRUPOS: { [grupo: string]: GrupoConfig } = {
  mama:      { info: 'mama',      cuestionarios: CUEST_MAMA,    tarjetas: TARJETAS_BASE },
  prostata:  { info: 'prostata',  cuestionarios: CUEST_GENERAL, tarjetas: TARJETAS_BASE },  // + QLQ-PR25 (CAMBIO 20, ver MODULO_EORTC_POR_TIPO)
  pulmon:    { info: 'pulmon',    cuestionarios: CUEST_GENERAL, tarjetas: TARJETAS_BASE },  // + QLQ-LC29 (CAMBIO 20, ver MODULO_EORTC_POR_TIPO)
  digestivo: { info: 'digestivo', cuestionarios: CUEST_GENERAL, tarjetas: TARJETAS_BASE },
  generico:  { info: 'generico',  cuestionarios: CUEST_GENERAL, tarjetas: TARJETAS_BASE }
};

// CAMBIO 20: módulo EORTC específico por tipo de cáncer (se hace ADEMÁS del QLQ-C30, en sus mismas fechas).
// Códigos de MODULOS_EORTC (shared/eortc/modulos-eortc.ts). Tipo que no esté aquí = sin módulo.
// Si luego esófago/gástrico/vía biliar se agrupan con otro tipo, solo hay que añadir su código aquí.
export const MODULO_EORTC_POR_TIPO: { [tipo: number]: string } = {
  3: 'CR29', 7: 'HCC18', 10: 'PAN26', 11: 'PR25', 12: 'LC29', 28: 'ANL27'
};
