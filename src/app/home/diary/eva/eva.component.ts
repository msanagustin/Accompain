import { Component, OnInit } from '@angular/core';
import { ModalController, AlertController, ToastController } from '@ionic/angular';
import * as moment from 'moment';
import { Eva } from 'src/app/redcap_interfaces/eva';
import { EvaService } from 'src/app/services/eva/eva.service';
import { ErrorAlertService } from 'src/app/services/error-alert/error-alert.service';

@Component({
  selector: 'app-eva', 
  templateUrl: './eva.component.html',
  styleUrls: ['./eva.component.scss'],
})
export class EvaComponent implements OnInit {

  eva_form: Eva;
  niveles = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10];   // CAMBIO 21
  // CAMBIO 2: evita enviar dos veces si se pulsa varias veces mientras se espera a REDCap
  enviando: boolean = false;

  todayDate;
  
  constructor(
    private modalCntrl: ModalController,
    private alertCntrl: AlertController,
    private toastCntrl: ToastController,
    private evaSrvc: EvaService,
    private errorAlert: ErrorAlertService   // CAMBIO 6
  ) {
    this.todayDate = moment().format("YYYY-MM-DD");
    this.eva_form = {}
   }

  ngOnInit() {
    // CAMBIO 21: fecha de hoy y ningún nivel marcado de antemano
    this.eva_form.fecha_eva = this.todayDate;
  }

  
  postEvaForm(): void {

    if(typeof(this.eva_form.eva) != "number" || this.eva_form.fecha_eva == null){
      this.presentAlert();
    } else {
      // ===== CAMBIO 2 (inicio): solo se avisa de éxito si REDCap ha confirmado =====
      // ANTES: el .then se ejecutaba sin esperar a REDCap y el .catch solo escribía en consola.
      //        Incluso el aviso "su médico se pondrá en contacto" salía aunque no se hubiera guardado.
      if (this.enviando) {
        return;
      }
      this.enviando = true;

      var date = this.eva_form.fecha_eva;
      const date2 = moment(date).format('YYYY-MM-DD');
      this.eva_form.fecha_eva = date2;

      this.evaSrvc.postEvaForm(this.eva_form).then(()=>{
        this.enviando = false;
        this.dismissModal();
        if (this.eva_form.eva < 8){
          this.presentConfirmToast();
        } else {
          this.presentDoctorToast();
        }

      }).catch((err) => {
        this.enviando = false;
        console.error(err);
        // Se queda en el formulario con los datos escritos para poder reintentar
        this.errorAlert.envioFallido(() => this.postEvaForm(), 'No se han podido enviar los datos', err);   // CAMBIO 6
      });
      // ===== CAMBIO 2 (fin) =====
    }
  }

  leaveModal(): void{
    if(this.eva_form.eva === undefined){
      this.dismissModal();
    } else {
      this.presentAlertConfirm();
    }
  }

  dismissModal(): void {
		this.modalCntrl.dismiss().then().catch();
  }

  async presentAlert() {
    const alert = await this.alertCntrl.create({
      cssClass: 'my-custom-class',
      header: 'Campos incompletos',
      message: 'Introducir fecha y nivel de dolor',
      mode:'ios',
      buttons: ['Vale']
    });

    await alert.present();
  }

  async presentConfirmToast() {
    const toast = await this.toastCntrl.create({
      message: 'Sus respuestas se han registrado correctamente.',
      duration: 4000,
      cssClass: 'toast-grande',
      mode: 'ios',
      color: "success"
    });
    toast.present();
  }

  // CAMBIO 2: aviso cuando el envío a REDCap falla
  async presentErrorToast() {
    const toast = await this.toastCntrl.create({
      message: 'No se ha podido guardar el registro. Revise la conexión e inténtelo de nuevo.',
      duration: 4000,
      mode: 'ios',
      color: "danger"
    });
    toast.present();
  }

  // CAMBIO 22: con dolor de 8 o más no se promete que el médico llamará (la app no puede asegurarlo).
  // Pendiente de Elena: texto definitivo y teléfono del equipo.
  async presentDoctorToast() {
    const alert = await this.alertCntrl.create({
      mode: 'ios', backdropDismiss: false,
      header: 'Su dolor es alto',
      message: 'Lo hemos anotado. Contacte con su equipo médico. Si es una urgencia o no puede esperar, llame al 112.',
      buttons: ['Entendido']
    });
    await alert.present();
  }

  async presentAlertConfirm() {
    const alert = await this.alertCntrl.create({
      cssClass: 'my-custom-class',
      header: 'Cerrar el cuestionario',
      message: 'Si sale se perderán todos los datos. ¿Desea salir de todas formas?',
      mode:'ios',
      buttons: [
        {
          text: 'Permanecer',
          role: 'cancel',
          cssClass: 'secondary',
        }, {
          text: 'Salir',
          handler: () => {
            this.dismissModal();
          }
        }
      ]
    });

    await alert.present();
  }

}
