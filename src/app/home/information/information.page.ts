import { Component, OnInit, ViewChild } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { IonContent, ModalController } from '@ionic/angular';
import { Capacitor } from '@capacitor/core';
import { App } from '@capacitor/app';
import { ModalLegalComponent } from './modal-legal/modal-legal.component';
import { ModalPrivacidadComponent } from './modal-privacidad/modal-privacidad.component';   // CAMBIO 12.2
import { PatientService } from 'src/app/services/patient/patient.service';
import { Patient } from 'src/app/redcap_interfaces/patient';
import { StorageService } from 'src/app/services/storage/storage.service';
import { SoporteService } from 'src/app/services/soporte/soporte.service';   // CAMBIO 23
import { GrupoCancerService } from 'src/app/services/grupo-cancer/grupo-cancer.service';   // CAMBIO 17
import { INFO_CANCER, INFO_POR_TIPO, InfoCancer } from 'src/app/const/info-cancer';      // CAMBIO 17
import { EMOCIONES, TEMAS_INFO, TemaInfo } from 'src/app/const/info-temas';

// CAMBIO 26: índice de temas (sin parámetro) y pantalla de cada tema (:tema)
@Component({
  selector: 'app-information',
  templateUrl: './information.page.html',
  styleUrls: ['./information.page.scss'],
})
export class InformationPage implements OnInit {

  // Último paciente leído, para no esperar a REDCap en cada tema
  private static ultimo: { id: number, patient: Patient } = null;

  @ViewChild(IonContent) contenido: IonContent;

  temaId: string = null;
  patient: Patient = null;
  cargando = true;
  error = false;
  version = '';

  // CAMBIO 19: infoA = información del grupo (o, si no hay, la del tipo); infoB = la del tipo, solo si existen las dos
  infoA: InfoCancer | null = null;
  infoB: InfoCancer | null = null;
  nombreCancer = 'cáncer';

  readonly emociones = EMOCIONES;
  readonly temasDolor = TEMAS_INFO.filter(t => t.grupo === 'dolor');
  readonly temasApp = TEMAS_INFO.filter(t => t.grupo === 'app');

  constructor(
    private modalCtrl: ModalController,
    private patientSrvc: PatientService,
    private storage: StorageService,
    private grupoSrvc: GrupoCancerService,   // CAMBIO 17
    private ruta: ActivatedRoute,
    private router: Router,
    public soporte: SoporteService   // CAMBIO 23
  ) {}

  ngOnInit() {
    this.temaId = this.ruta.snapshot.paramMap.get('tema');
    this.cargar();
    if (Capacitor.isNativePlatform()) {
      App.getInfo().then(i => this.version = i.version).catch(() => {});
    }
  }

  async cargar(): Promise<void> {
    this.error = false;
    this.cargando = true;
    try {
      const id = Number(await this.storage.getString('record_id'));
      let ultimo = InformationPage.ultimo;
      if (!ultimo || ultimo.id !== id || !this.temaId) {
        const data = await this.patientSrvc.getPatient(id).toPromise();
        if (!data || !data[0]) { throw new Error('sin datos'); }
        ultimo = InformationPage.ultimo = { id, patient: data[0] };
      }
      this.patient = ultimo.patient;
      const tipo = this.patient.tipo_primario;
      const infoGrupo = INFO_CANCER[this.grupoSrvc.configDe(tipo).info] || null;
      const infoTipo = INFO_POR_TIPO[Number(tipo)] || null;
      this.infoA = infoGrupo || infoTipo;
      this.infoB = (infoGrupo && infoTipo) ? infoTipo : null;
      this.nombreCancer = this.grupoSrvc.nombreCancer(tipo);   // misma función que Dieta y Ejercicio
    } catch (err) {
      this.error = true;
      console.error('No se pudo cargar la información del paciente');
    }
    this.cargando = false;
  }

  // Tema abierto
  get info(): InfoCancer | null {
    return this.temaId === 'enfermedad' ? this.infoA : this.temaId === 'tipo' ? this.infoB : null;
  }
  get tema(): TemaInfo | undefined {
    return TEMAS_INFO.find(t => t.id === this.temaId);
  }
  get orden(): { id: string, titulo: string }[] {
    return [
      ...(this.infoA ? [{ id: 'enfermedad', titulo: this.corto(this.infoA) }] : []),
      ...(this.infoB ? [{ id: 'tipo', titulo: this.corto(this.infoB) }] : []),
      { id: 'emociones', titulo: 'Las emociones' },
      ...TEMAS_INFO.map(t => ({ id: t.id, titulo: t.titulo }))
    ];
  }
  get siguiente(): { id: string, titulo: string } | undefined {
    const o = this.orden;
    const i = o.findIndex(t => t.id === this.temaId);
    return i >= 0 ? o[i + 1] : undefined;
  }

  // "Cáncer de mama: Lo que necesitas saber" -> "Cáncer de mama"
  corto(i: InfoCancer): string {
    return i.titulo.split(':')[0];
  }
  conCancer(texto: string): string {
    return texto.replace('{cancer}', this.nombreCancer);
  }

  abrir(id: string): void {
    this.router.navigate(['/tabs/home/information', id]);
  }
  // Se cambia en la misma pantalla: la flecha de volver siempre lleva a la lista de temas
  irSiguiente(): void {
    this.temaId = this.siguiente.id;
    this.contenido.scrollToTop(0);
  }

  async openModalInfo() {
    const modal = await this.modalCtrl.create({ component: ModalLegalComponent });
    return await modal.present();
  }

  // CAMBIO 12.2: política de privacidad (separada de la información legal)
  async openModalPrivacidad() {
    const modal = await this.modalCtrl.create({ component: ModalPrivacidadComponent });
    return await modal.present();
  }
}
