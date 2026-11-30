import { Component, ElementRef, OnInit, ViewChild } from '@angular/core';
import { AlertController, IonContent, NavController } from '@ionic/angular';
import { DraftService } from 'src/app/services/draft/draft.service';
import { FinEnvioService } from 'src/app/services/fin-envio/fin-envio.service';
import { BloqueEortc, ESCALA_EORTC, ItemEortc, ModuloEortc, MODULOS_EORTC } from 'src/app/shared/eortc/modulos-eortc';
import { EortcService } from 'src/app/services/eortc/eortc.service';
import { QuestService } from 'src/app/services/quest/quest.service';
import { ErrorAlertService } from 'src/app/services/error-alert/error-alert.service';

// Una pantalla del cuestionario: la introducción, un bloque, o (solo si el sexo no consta en REDCap)
// la elección entre los dos encabezados originales "Sólo para varones" / "Sólo para mujeres".
type Pantalla =
  { tipo: 'intro' } |
  { tipo: 'bloque', bloque: BloqueEortc } |
  { tipo: 'sexo', hombre: BloqueEortc, mujer: BloqueEortc };

// Ítems sueltos que se pueden dejar sin responder dentro de un bloque obligatorio
// (PR25 38: lleva su propio aviso literal "Conteste esta pregunta sólo si…").
interface Opcion { valor: number; texto: string; }

const ITEMS_OPCIONALES: { [codigo: string]: number[] } = { PR25: [38] };

// CAMBIO 20: pantalla genérica de los módulos EORTC. El módulo sale de tipo_primario (no va en la URL).
// Textos literales de shared/eortc/modulos-eortc.ts: aquí NO se añade ni se cambia texto del cuestionario.
@Component({
  selector: 'app-eortc',
  templateUrl: './eortc.page.html',
  styleUrls: ['./eortc.page.scss'],
})
export class EortcPage implements OnInit {
  @ViewChild(IonContent) content: IonContent;

  cargando = true;
  enviando = false;
  modulo: ModuloEortc | null = null;
  sexoPaciente = '';     // 'H' | 'M' leído de REDCap ('' si no consta)
  sexoElegido = '';      // solo si no consta: el que elige el paciente al llegar a esos bloques
  resp: { [campo: string]: number } = {};
  paso = 0;
  escala = ESCALA_EORTC;

  // Estado de la plantilla. Son PROPIEDADES (no getters ni funciones que devuelvan arrays nuevos):
  // si cambiaran en cada detección de cambios, Angular volvería a crear las tarjetas y los botones
  // al pulsar una opción y la pantalla saltaría a otra pregunta.
  pantallas: Pantalla[] = [{ tipo: 'intro' }];   // se recalcula solo si cambia el estoma o el sexo
  actual: Pantalla = { tipo: 'intro' };
  bloqueActual: BloqueEortc | null = null;
  selectorSexo: { hombre: BloqueEortc, mujer: BloqueEortc } | null = null;
  esUltima = false;
  private opcionesItem = new Map<ItemEortc, Opcion[]>();   // opciones de cada ítem, creadas una sola vez

  constructor(
    private eortcSrvc: EortcService,
    private questSrvc: QuestService,
    private alertCntrl: AlertController,
    private errorAlert: ErrorAlertService,
    private draft: DraftService,          // CAMBIO 22
    private fin: FinEnvioService,
    private nav: NavController,
    private host: ElementRef
  ) {}

  async ngOnInit() {
    try {
      const datos = await this.eortcSrvc.cargar();
      this.modulo = datos.modulo ? MODULOS_EORTC[datos.modulo] : null;
      this.sexoPaciente = datos.sexo;
      this.prepararOpciones();
    } catch (err) {
      console.error('EORTC: no se pudieron cargar los datos del paciente', err);
    }
    await this.recuperar();
    this.recalcularPantallas();
    this.cargando = false;
  }

  // ---------- borrador (CAMBIO 22) ----------
  private get clave(): string { return 'eortc_' + this.modulo.codigo; }

  private async recuperar(): Promise<void> {
    const b = this.modulo ? await this.draft.cargar(this.clave) : null;
    if (!b) { return; }
    const alert = await this.alertCntrl.create({
      mode: 'ios', backdropDismiss: false, header: 'Lo dejó a medias', message: '¿Quiere seguir por donde iba?',
      buttons: [{ text: 'Empezar de nuevo', role: 'nuevo' }, { text: 'Seguir', role: 'seguir' }]
    });
    await alert.present();
    if ((await alert.onDidDismiss()).role === 'seguir') {
      this.resp = b.resp || {};
      this.sexoElegido = b.sexoElegido || '';
      this.paso = b.paso || 0;
    } else {
      this.draft.borrar(this.clave);
    }
  }

  private guardarBorrador(): void {
    if (this.modulo && Object.keys(this.resp).length > 0) {
      this.draft.guardar(this.clave, { resp: this.resp, sexoElegido: this.sexoElegido, paso: this.paso });
    }
  }

  // Preguntas obligatorias sin contestar de la pantalla: se marcan y se lleva al paciente a la primera
  marcarFaltan = false;
  falta(b: BloqueEortc, i: ItemEortc): boolean {
    return this.marcarFaltan && !this.opcional(b, i) && this.resp[this.campo(b, i)] === undefined;
  }

  // ---------- trackBy (por número de ítem EORTC / valor de la opción) ----------
  trackItem(index: number, i: ItemEortc) {
    return i.n !== null ? i.n : 'sino';
  }

  trackOpcion(index: number, o: Opcion) {
    return o.valor;
  }

  // ---------- secuencia de pantallas (depende de la respuesta de estoma y del sexo) ----------
  private recalcularPantallas(): void {
    const out: Pantalla[] = [{ tipo: 'intro' }];
    if (this.modulo) {
      const sexo = this.sexoPaciente || this.sexoElegido;
      const stoma = this.valorStoma();
      const hombre = this.modulo.bloques.find(b => b.condicion === 'hombre');
      const mujer = this.modulo.bloques.find(b => b.condicion === 'mujer');
      let selectorPuesto = false;

      this.modulo.bloques.forEach(b => {
        switch (b.condicion) {
          case 'stoma_si':
            if (stoma === 1) { out.push({ tipo: 'bloque', bloque: b }); }
            break;
          case 'stoma_no':
            if (stoma === 2) { out.push({ tipo: 'bloque', bloque: b }); }
            break;
          case 'hombre':
          case 'mujer':
            if (!this.sexoPaciente && !selectorPuesto && hombre && mujer) {
              out.push({ tipo: 'sexo', hombre, mujer });
              selectorPuesto = true;
            }
            if ((sexo === 'H' && b.condicion === 'hombre') || (sexo === 'M' && b.condicion === 'mujer')) {
              out.push({ tipo: 'bloque', bloque: b });
            }
            break;
          default:   // null u 'opcional'
            out.push({ tipo: 'bloque', bloque: b });
        }
      });
    }
    this.pantallas = out;
    this.actualizarActual();
  }

  // Pantalla actual y datos derivados (se llama al cambiar de paso o al recalcular las pantallas)
  private actualizarActual(): void {
    this.actual = this.pantallas[Math.min(this.paso, this.pantallas.length - 1)];
    this.bloqueActual = this.actual.tipo === 'bloque' ? this.actual.bloque : null;
    this.selectorSexo = this.actual.tipo === 'sexo' ? this.actual : null;
    this.esUltima = this.paso >= this.pantallas.length - 1;
  }

  // Respuesta Sí(1)/No(2) a la pregunta de la bolsa (CR29 48 / ANL27 sin número)
  private valorStoma(): number | undefined {
    const b = this.modulo && this.modulo.bloques.find(x => x.items.some(i => i.tipo === 'sino'));
    if (!b) {
      return undefined;
    }
    return this.resp[this.campo(b, b.items.find(i => i.tipo === 'sino'))];
  }

  // ---------- ítems ----------
  campo(b: BloqueEortc, i: ItemEortc): string {
    return this.eortcSrvc.campo(this.modulo.codigo, b, i);
  }

  // Se crean una sola vez al cargar el módulo
  private prepararOpciones(): void {
    this.opcionesItem.clear();
    if (!this.modulo) {
      return;
    }
    this.modulo.bloques.forEach(b => b.items.forEach(i => {
      let lista: Opcion[];
      if (i.tipo === 'sino') {
        lista = (i.opciones || ['Sí', 'No']).map((t, k) => ({ valor: k + 1, texto: t }));
      } else {
        lista = this.escala.map((t, k) => ({ valor: k + 1, texto: t }));
        if (this.modulo.codigo === 'ANL27' && i.n === 53) {
          lista.push({ valor: 5, texto: 'No procede' });   // ANL27 ítem 53
        }
      }
      this.opcionesItem.set(i, lista);
    }));
  }

  // Devuelve SIEMPRE el mismo array para cada ítem (no crea uno nuevo)
  opciones(i: ItemEortc): Opcion[] {
    return this.opcionesItem.get(i) || [];
  }

  opcional(b: BloqueEortc, i: ItemEortc): boolean {
    return b.condicion === 'opcional' || (ITEMS_OPCIONALES[this.modulo.codigo] || []).includes(i.n);
  }

  bloqueCompleto(b: BloqueEortc): boolean {
    return b.items.every(i => this.opcional(b, i) || this.resp[this.campo(b, i)] !== undefined);
  }

  bloqueVacio(b: BloqueEortc): boolean {
    return b.items.every(i => this.resp[this.campo(b, i)] === undefined);
  }

  async marcar(b: BloqueEortc, i: ItemEortc, valor: any) {
    const c = this.campo(b, i);
    const nuevo = (valor === undefined || valor === null || valor === '') ? undefined : +valor;
    if (this.resp[c] === nuevo) {
      return;   // ionChange repetido (p. ej. al fijar [value]): no hay nada que hacer
    }
    if (nuevo === undefined) {
      delete this.resp[c];
    } else {
      this.resp[c] = nuevo;
    }
    this.guardarBorrador();

    // Solo la respuesta de estoma cambia qué bloques se muestran. En ese caso se guarda la
    // posición del scroll antes de recalcular y se restaura después.
    if (i.tipo === 'sino') {
      const el = this.content ? await this.content.getScrollElement() : null;
      const top = el ? el.scrollTop : 0;
      this.recalcularPantallas();
      if (el) {
        setTimeout(() => {
          if (Math.abs(el.scrollTop - top) > 1) {
            this.content.scrollToPoint(0, top, 0);
          }
        });
      }
    }
  }

  // ---------- navegación ----------
  elegirSexo(s: 'H' | 'M') {
    this.sexoElegido = s;
    this.recalcularPantallas();
    this.siguiente();
  }

  siguiente() {
    if (this.bloqueActual && !this.bloqueCompleto(this.bloqueActual)) {
      this.marcarFaltan = true;
      setTimeout(() => {
        const el = this.host.nativeElement.querySelector('.falta');
        if (el) { el.scrollIntoView({ behavior: 'smooth', block: 'center' }); }
      });
      return;
    }
    this.marcarFaltan = false;
    if (this.esUltima) {
      this.enviar();
      return;
    }
    this.paso++;
    this.guardarBorrador();
    this.actualizarActual();
    this.arriba();
  }

  anterior() {
    if (this.paso > 0) {
      this.paso--;
      this.marcarFaltan = false;
      this.actualizarActual();
      this.arriba();
    }
  }

  // Solo al cambiar de pantalla (nunca al responder)
  private arriba() {
    if (this.content) {
      this.content.scrollToTop(200);
    }
  }

  // ---------- guardado (patrón QLQ-BR23 / CAMBIO 2) ----------
  enviar(): void {
    if (this.enviando || !this.modulo) {
      return;
    }
    // Solo las respuestas de los bloques que realmente se han mostrado (si cambió estoma o sexo, las otras no van)
    const salida: { [campo: string]: number } = {};
    this.pantallas.forEach(p => {
      if (p.tipo === 'bloque') {
        p.bloque.items.forEach(i => {
          const c = this.campo(p.bloque, i);
          if (this.resp[c] !== undefined) {
            salida[c] = this.resp[c];
          }
        });
      }
    });

    this.enviando = true;
    this.eortcSrvc.enviar(this.modulo.codigo, salida).then(() => this.terminar(), err => {
      this.enviando = false;
      console.error('No se pudo enviar el cuestionario', err && err.status);
      // Se queda en el cuestionario con las respuestas intactas para poder reintentar
      this.errorAlert.envioFallido(() => this.enviar(), undefined, err);
    });
  }

  // Ya está guardado en REDCap: pase lo que pase aquí, no se vuelve a ofrecer enviarlo
  private async terminar(): Promise<void> {
    try {
      await this.draft.borrar(this.clave);
      this.questSrvc.blockQuest(9);
      await this.fin.mostrar(9);
    } catch (err) {
      this.nav.navigateBack('/tabs/quest');
    }
    this.enviando = false;
    this.resp = {};
  }

  async leaveQuest(): Promise<void> {
    if (Object.keys(this.resp).length === 0) {
      this.nav.navigateBack('/tabs/quest');
      return;
    }
    const alert = await this.alertCntrl.create({
      mode: 'ios', header: '¿Quiere dejarlo para luego?', cssClass: 'alerta-vertical',
      message: 'Sus respuestas se quedan guardadas en este móvil durante 2 días.',
      buttons: [
        { text: 'Seguir contestando', role: 'cancel' },
        { text: 'Guardar y salir', handler: () => { this.guardarBorrador(); this.nav.navigateBack('/tabs/quest'); } },
        { text: 'Borrar y salir', role: 'destructive', handler: () => { this.draft.borrar(this.clave); this.nav.navigateBack('/tabs/quest'); } }
      ]
    });
    await alert.present();
  }
}
