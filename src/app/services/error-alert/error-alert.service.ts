import { Injectable } from '@angular/core';
import { AlertController } from '@ionic/angular';

// Aviso ÚNICO de "no se ha podido enviar a REDCap", compartido por todos los formularios y cuestionarios.
// Diálogo nativo estilo iOS (como "¿Activar notificaciones?"): sin colores, sin rojo y sin iconos.
@Injectable({
  providedIn: 'root'
})
export class ErrorAlertService {

  private abierta = false;   // evita apilar dos avisos iguales si llegan dos errores seguidos

  constructor(private alertCtrl: AlertController) {}

  // Se muestra cuando REDCap no confirma el envío.
  // "reintentar" es la MISMA función de envío del formulario: no se duplica lógica. Como los contadores
  // (num_qlq, num_modulo…) solo suben cuando REDCap confirma, el reintento usa la misma instancia
  // repetible y no crea registros repetidos.
  // "cabecera" permite adaptar el título (por ejemplo, en mensajes no hay "respuestas").
  async envioFallido(reintentar: () => void, cabecera: string = 'No se han podido enviar las respuestas') {
    if (this.abierta) {
      return;
    }
    this.abierta = true;
    const alert = await this.alertCtrl.create({
      mode: 'ios',
      backdropDismiss: false,
      header: cabecera,
      message: 'Compruebe su conexión a internet e inténtelo de nuevo.',
      buttons: [
        { text: 'Más tarde', role: 'cancel' },
        { text: 'Reintentar', handler: () => { reintentar(); } }
      ]
    });
    alert.onDidDismiss().then(() => { this.abierta = false; });
    await alert.present();
  }
}
