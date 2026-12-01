// CAMBIO 30: módulo oncogeriátrico ("Mi día a día"). MAQUETA para enseñar la propuesta a la médica.
// Solo es la interfaz: no hay preguntas de ningún test, no se lee ni se guarda nada en REDCap.
// Pendiente: escalas, plazos y avisos (equipo médico), permisos, y los campos de REDCap (entre ellos, el que lo activa por paciente).
export interface ParteModulo {
  id: string;
  titulo: string;
  resumen: string;
  escala: string;          // '' = preguntas propias, sin escala
  icono: string;
  soloPaciente?: boolean;  // no la puede contestar otra persona por el paciente
}

// Al hacerlo de verdad, esto lo decidirá un campo de REDCap por paciente
export const MODULO_ONCOGERIATRICO_VISIBLE = true;

export const PARTES_MODULO: ParteModulo[] = [
  { id: 'autonomia', titulo: 'Autonomía', resumen: 'Lo que puede hacer en casa y fuera', escala: 'Lawton y Brody. Barthel, si hace falta', icono: 'home-outline' },
  { id: 'caidas', titulo: 'Caídas', resumen: 'Si se ha caído desde la última vez', escala: '', icono: 'walk-outline' },
  { id: 'nutricion', titulo: 'Peso y apetito', resumen: 'Cómo come y si ha perdido peso', escala: '', icono: 'restaurant-outline' },
  { id: 'medicacion', titulo: 'Medicación', resumen: 'Cuántas medicinas toma y si olvida alguna', escala: '', icono: 'medkit-outline' },
  { id: 'apoyo', titulo: 'Apoyo en casa', resumen: 'Con quién vive y quién le ayuda', escala: '', icono: 'people-outline' },
  { id: 'animo', titulo: 'Ánimo', resumen: 'Cómo se siente', escala: 'GDS-15', icono: 'happy-outline', soloPaciente: true },
  { id: 'calidad', titulo: 'Calidad de vida', resumen: 'Cómo le afecta la enfermedad en su vida', escala: 'QLQ-ELD14', icono: 'sunny-outline', soloPaciente: true }
];
