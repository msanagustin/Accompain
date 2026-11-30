import { Component, ElementRef, EventEmitter, Input, OnChanges, Output, SimpleChanges, ViewChild } from '@angular/core';
import { IonContent } from '@ionic/angular';

export interface PasoAsistente {
  tipo: 'opciones' | 'numeros' | 'texto' | 'cuerpo' | 'resumen';
  campo: string;
  rotulo: string;
  texto: string;
  ayuda?: string;
  escala?: string;   // qué significan el 0 y el 10
  opciones?: { option: string, redcap_value: any }[];
}

// CAMBIO 22: una pregunta por pantalla, con botones grandes y progreso.
// No cambia ni el texto, ni el orden, ni los valores: los recibe de los ficheros de cada cuestionario.
@Component({
  selector: 'app-asistente',
  templateUrl: './asistente.component.html',
  styleUrls: ['./asistente.component.scss']
})
export class AsistenteComponent implements OnChanges {
  @Input() titulo = '';
  @Input() preguntas: any[] = [];
  @Input() respuestas: any = {};
  @Input() permiteVacias = false;   // si se puede enviar sin contestar todo (como hasta ahora en ese cuestionario)
  @Input() enviando = false;
  @Input() indice = 0;
  @Input() cuerpoCompleto = true;   // BPI: ya ha marcado zonas o ha dicho que no le duele
  @Output() cambio = new EventEmitter<number>();
  @Output() enviar = new EventEmitter<void>();
  @Output() salir = new EventEmitter<void>();

  @ViewChild(IonContent) content: IonContent;
  @ViewChild('cabecera') cabecera: ElementRef;

  pasos: PasoAsistente[] = [];
  aviso = '';
  principales = 0;

  ngOnChanges(c: SimpleChanges) {
    if (c.preguntas || c.respuestas) {
      this.recalcular();
    }
  }

  get paso(): PasoAsistente | null { return this.pasos[this.indice] || null; }
  get enResumen(): boolean { return !!this.paso && this.paso.tipo === 'resumen'; }
  get progreso(): number { return this.pasos.length > 1 ? this.indice / (this.pasos.length - 1) : 0; }
  get faltan(): { i: number, p: PasoAsistente }[] {
    return this.pasos.map((p, i) => ({ i, p })).filter(x => x.p.tipo !== 'resumen' && !this.contestado(x.p));
  }

  contestado(p: PasoAsistente): boolean {
    if (p.tipo === 'cuerpo') {
      return this.cuerpoCompleto;
    }
    const v = this.respuestas[p.campo];
    return v !== undefined && v !== null && String(v).trim() !== '';
  }

  // Preguntas visibles ahora mismo (condiciones de BR23 y subpreguntas de los síntomas con "Sí")
  recalcular(): void {
    const lista: PasoAsistente[] = [];
    let n = 0;
    (this.preguntas || []).forEach(q => {
      if (q.condition) {
        const base = this.preguntas.find(x => x.id === q.condition.question_id);
        const r = base ? this.respuestas[base.redcap_value] : undefined;
        if (r === undefined || r === null || !q.condition.valid_values.includes(r)) {
          return;
        }
      } else {
        n++;
      }
      const rotulo = q.condition ? `Pregunta ${n} (continuación)` : `Pregunta ${n}`;
      lista.push(this.crear(q, rotulo));
      const elegida = (q.answers || []).find((a: any) => a.redcap_value === this.respuestas[q.redcap_value]);
      ((elegida && elegida.properties) || []).forEach((p: any) => lista.push(this.crear(p, `Pregunta ${n} (continuación)`)));
    });
    this.principales = n;
    lista.push({ tipo: 'resumen', campo: '', rotulo: '', texto: '' });
    this.pasos = lista;
    if (this.indice >= lista.length) {
      this.indice = lista.length - 1;
    }
  }

  private crear(q: any, rotulo: string): PasoAsistente {
    const op = q.answers || [];
    let tipo: PasoAsistente['tipo'] = 'opciones';
    if (q.tipo === 'cuerpo') {
      tipo = 'cuerpo';
    } else if (q.input_type === 'text') {
      tipo = 'texto';
    } else if (op.length > 5 && op.every((o: any) => /^\d+$/.test(String(o.option).trim()))) {
      tipo = 'numeros';
    }
    // CAMBIO 27: "(0=…; 10=…)" se muestra aparte, en pequeño. Las palabras son las mismas.
    let texto = q.question;
    let escala: string;
    const m = tipo === 'numeros' && /^([\s\S]*?)\s*\((0\s*=[^)]*)\)\s*([:.]?)\s*$/.exec(texto);
    if (m) {
      texto = m[1] + m[3];
      escala = m[2].replace(/\s*=\s*/g, ' = ');
    }
    return { tipo, rotulo, campo: q.redcap_value, texto, escala, ayuda: q.ayuda, opciones: op };
  }

  elegir(valor: any): void {
    this.respuestas[this.paso.campo] = valor;
    this.aviso = '';
    this.recalcular();
    this.cambio.emit(this.indice);
  }

  escribir(valor: any): void {
    this.respuestas[this.paso.campo] = valor;
    this.aviso = '';
    this.cambio.emit(this.indice);
  }

  siguiente(): void {
    if (!this.contestado(this.paso) && !this.permiteVacias) {
      this.aviso = this.paso.tipo === 'texto' ? 'Escriba su respuesta para continuar.' : 'Elija una respuesta para continuar.';
      return;
    }
    this.ir(this.indice + 1);
  }

  anterior(): void {
    if (this.indice > 0) {
      this.ir(this.indice - 1);
    }
  }

  ir(i: number): void {
    this.indice = Math.max(0, Math.min(i, this.pasos.length - 1));
    this.aviso = '';
    this.cambio.emit(this.indice);
    if (this.content) {
      this.content.scrollToTop(0);
    }
    setTimeout(() => this.cabecera && this.cabecera.nativeElement.focus({ preventScroll: true }));
  }
}
