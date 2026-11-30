import { AsistenteComponent } from './asistente.component';

const PREGUNTAS = [
  { id: 1, question: 'A', redcap_value: 'a', answers: [{ option: 'No', redcap_value: 0 }, { option: 'Sí', redcap_value: 1, properties: [{ question: 'A2', redcap_value: 'a2', answers: [{ option: 'x', redcap_value: 1 }] }] }] },
  { id: 2, question: 'B', redcap_value: 'b', answers: [{ option: 'x', redcap_value: 1 }, { option: 'y', redcap_value: 2 }] },
  { id: 3, question: 'C', redcap_value: 'c', condition: { question_id: 2, valid_values: [2] }, answers: [{ option: 'x', redcap_value: 1 }] }
];

describe('Asistente (una pregunta por pantalla)', () => {
  let a: AsistenteComponent;
  beforeEach(() => { a = new AsistenteComponent(); a.preguntas = PREGUNTAS; a.respuestas = {}; a.recalcular(); });
  it('empieza con las preguntas principales y el resumen', () => expect(a.pasos.map(p => p.campo)).toEqual(['a', 'b', '']));
  it('"Sí" añade la subpregunta y "No" la quita', () => {
    a.elegir(1); expect(a.pasos.map(p => p.campo)).toEqual(['a', 'a2', 'b', '']);
    a.elegir(0); expect(a.pasos.map(p => p.campo)).toEqual(['a', 'b', '']);
  });
  it('el 0 cuenta como contestado', () => { a.elegir(0); expect(a.contestado(a.pasos[0])).toBe(true); });
  it('no avanza sin contestar si es obligatorio', () => { a.siguiente(); expect(a.indice).toBe(0); expect(a.aviso).not.toBe(''); });
  it('avanza sin contestar si se puede saltar', () => { a.permiteVacias = true; a.siguiente(); expect(a.indice).toBe(1); });
  it('las preguntas con condición aparecen solo si toca', () => {
    a.indice = 1; a.elegir(2); expect(a.pasos.map(p => p.campo)).toContain('c');
    a.elegir(1); expect(a.pasos.map(p => p.campo)).not.toContain('c');
  });
  it('separa la explicación de la escala sin cambiar palabras', () => {
    const answers = Array.from({ length: 11 }, (_, i) => ({ option: String(i), redcap_value: i }));
    a.preguntas = [{ id: 1, question: 'Su SUEÑO (0=No infiere; 10=Infiere por completo):', redcap_value: 's', answers },
      { id: 2, question: 'Picor (en la piel)', redcap_value: 'p', answers }];
    a.recalcular();
    expect([a.pasos[0].texto, a.pasos[0].escala]).toEqual(['Su SUEÑO:', '0 = No infiere; 10 = Infiere por completo']);
    expect([a.pasos[1].texto, a.pasos[1].escala]).toEqual(['Picor (en la piel)', undefined]);
  });
  it('dice cuáles faltan', () => { a.elegir(0); expect(a.faltan.map(f => f.p.campo)).toEqual(['b']); });
});
