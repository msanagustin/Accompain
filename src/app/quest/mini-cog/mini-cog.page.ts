import { Component, ElementRef, OnInit, ViewChild } from '@angular/core';
import { NativeAudio } from '@ionic-native/native-audio/ngx';
import SwiperCore, { Autoplay, Keyboard, Pagination, Scrollbar, Zoom } from 'swiper';
import { Camera, CameraOptions } from '@ionic-native/camera/ngx';
import { Router } from '@angular/router';
import { AlertController, ToastController, Platform } from '@ionic/angular';
//import { MiniCog } from 'src/app/redcap_interfaces/miniCog';
//import { MCForm } from 'src/app/interfaces/mc-form';
import { DatetimeService } from 'src/app/services/datetime/datetime.service';
import { QuestService } from 'src/app/services/quest/quest.service';
//import { MiniCogService } from 'src/app/services/minicog/miniCog.service';

SwiperCore.use([Autoplay, Keyboard, Pagination, Scrollbar, Zoom]);

@Component({
  selector: 'app-mini-cog',
  templateUrl: './mini-cog.page.html',
  styleUrls: ['./mini-cog.page.scss'],
})
export class MiniCogPage implements OnInit {

  palabras: { numero: number, palabras: string[] }[] = [
    { numero: 1, palabras: ['papel', 'bicicleta', 'cuchara'] },
    { numero: 2, palabras: ['manzana', 'amanecer', 'silla'] },
    { numero: 3, palabras: ['mesa', 'llave', 'libro'] }
  ];

  instrucciones: string[] = [
    '',
    'Por favor, dibuje un reloj en el papel. Comience dibujando un círculo grande.',
    'Coloque todos los números en el círculo.',
    'Ahora coloque las manecillas del reloj para que marquen las 11 y 10.'
  ];

  instruccionActual: number | null = 0;

  @ViewChild('video') video: ElementRef<HTMLVideoElement>;
  @ViewChild('canvas') canvas: ElementRef<HTMLCanvasElement>;
  foto: string | null = null;

  numero: number;
  intentos = 3;
  //miniCog_form: MiniCog = {};
  //mc_form: MCForm[];
  buttonDisabled = false;
  buttonDisabled2 = false;
  comprobarDisabled = false;
  mostrarDeslizar = false;
  temporizadorEnMarcha: boolean = false;
  palabra1_1: string;
  palabra1_2: string;
  palabra1_3: string;
  palabra2_1: string;
  palabra2_2: string;
  palabra2_3: string;

  constructor(
    private alertController: AlertController,
    private alertCntrl: AlertController,
    private router: Router,
    private dateTimeSrvc: DatetimeService,
    //private miniCogSrvc: MiniCogService,
    private questSrvc: QuestService,
    private toastCntrl: ToastController,
    private camera: Camera
  ) {
    this.numero = this.NumeroAleatorio();
  }

  ngOnInit() {}

  NumeroAleatorio(): number {
    return Math.floor(Math.random() * this.palabras.length);
  }

  async playPalabras() {
    const alert = await this.alertController.create({
      header: 'Asegúrese de tener el volumen al máximo',
      message: 'Por favor, asegúrese de que el volumen de su dispositivo esté al máximo para poder escuchar las palabras correctamente.',
      buttons: [
        {
          text: 'OK',
          handler: () => {
            this.reproducirAudio();  // Llama al método que reproduce el audio
          }
        }
      ]
    });
    await alert.present();
  }
  
  reproducirAudio() {
    console.log(this.numero);
    const palabrasAudio = new Audio(`assets/audio/P${this.numero + 1}.mp3`);
  
    // Intenta reproducir el audio
    palabrasAudio.play().then(() => {
      // Si se reproduce con éxito, desactiva el botón
      this.buttonDisabled = true;
    }).catch((error) => {
      // Si hay un error en la reproducción, muestra un mensaje en la consola
      console.error('Error al reproducir el audio:', error);
    });
  }

  async comprobarPalabras() {
      // Verificar que las tres palabras estén rellenadas
    if (!this.palabra1_1 || !this.palabra1_2 || !this.palabra1_3) {
      const alert = await this.alertController.create({
        header: 'Faltan palabras',
        message: 'Debe rellenar todas las palabras antes de comprobar.',
        buttons: ['OK']
      });
      await alert.present();
      return; // Salir de la función si alguna palabra no está rellenada
    }

    const palabrasCorrectas = this.palabras[this.numero].palabras.map(palabra => palabra.toLowerCase());
    const palabrasUsuario = [this.palabra1_1.toLowerCase(), this.palabra1_2.toLowerCase(), this.palabra1_3.toLowerCase()];

    if (palabrasCorrectas.every((palabra, index) => palabra === palabrasUsuario[index])) {
      this.comprobarDisabled = true;
      const alert = await this.alertController.create({
        header: '¡Correcto!',
        message: 'Todas las palabras coinciden.',
        buttons: ['OK']
      });
      await alert.present();
    } else {
      this.intentos--;

      if (this.intentos > 0) {
        const alert = await this.alertController.create({
          header: '¡Incorrecto!',
          message: `Le quedan ${this.intentos} intentos.`,
          buttons: [
            {
              text: 'OK'
            },
            {
              text: 'Volver a escuchar',
              handler: () => {
                this.playPalabras();
                this.palabra1_1 = '';
                this.palabra1_2 = '';
                this.palabra1_3 = '';
              }
            }
          ]
        });
        await alert.present();
      } else {
        this.comprobarDisabled = true;
        const alert = await this.alertController.create({
          header: 'Ha agotado los intentos',
          message: 'Ya no tiene más intentos disponibles. Pase a la siguiente sección.',
          buttons: ['OK']
        });
        await alert.present();
      }
    }
  }

  // Dentro de tu clase
  temporizador: any;

  iniciarTemporizador() {
    const tiempoLimite = 180000; // 3 minutos en milisegundos
    this.temporizador = setTimeout(() => {
      console.log("El tiempo ha expirado.");
      this.alertaTiempo();
    }, tiempoLimite);
  }

  detenerTemporizador() {
    clearTimeout(this.temporizador);
  }

  mostrarSiguienteInstruccion() {
    if (!this.temporizadorEnMarcha) {
      this.iniciarTemporizador();
      this.temporizadorEnMarcha = true;
    }
    if (this.instruccionActual !== null && this.instruccionActual < this.instrucciones.length - 1) {
      this.instruccionActual++;
    } else {
      this.mostrarDeslizar = true;
      this.buttonDisabled2 = true;
      this.detenerTemporizador()
    }
  }

  async alertaTiempo() {
    const alert = await this.alertController.create({
      header: 'Tiempo Expirado',
      message: 'El tiempo ha expirado. Se pasará a la siguiente sección.',
      buttons: ['OK']
    });

    this.mostrarDeslizar = true;
    this.buttonDisabled2 = true;

    await alert.present();
  }

  iniciarCamara() {
    const options: CameraOptions = {
      quality: 100,
      destinationType: this.camera.DestinationType.DATA_URL,
      encodingType: this.camera.EncodingType.JPEG,
      mediaType: this.camera.MediaType.PICTURE,
      saveToPhotoAlbum: false,
      correctOrientation: true,
      sourceType: this.camera.PictureSourceType.CAMERA // Abrir directamente la cámara
    };

    this.camera.getPicture(options).then((imageData) => {
      // La imagen se retorna en base64, se puede asignar a una variable para mostrarla
      this.foto = 'data:image/jpeg;base64,' + imageData;
    }, (err) => {
      console.error('Error al tomar la foto', err);
    });
  }

  // En tu componente
  comprobarDisabled2: boolean = false;

  enviarCuestionario() {
    this.comprobarPalabras2()
    this.foto
  }

  async comprobarPalabras2() {
    // Verificar que las tres palabras estén rellenadas
    if (!this.palabra2_1 || !this.palabra2_2 || !this.palabra2_3) {
      const alert = await this.alertController.create({
        header: 'Faltan palabras',
        message: 'Debe rellenar todas las palabras antes de enviar el cuestionario.',
        buttons: ['OK']
      });
      await alert.present();
      return; // Salir de la función si alguna palabra no está rellenada
    }
    else {
      this.presentToast();
      this.router.navigateByUrl('tabs/quest');
    }
  }

  async presentToast() {
    const toast = await this.toastCntrl.create({
      message: 'Ha terminado el Mini-Cog.',   // CAMBIO 21: todavía no se guarda en REDCap (pendiente de Elena)
      duration: 4000,
      cssClass: 'toast-grande',
      mode: 'ios',
      color: "success"
    });
    toast.present();
  }

  leaveQuest() {
    this.alertController.create({
      header: '¿Seguro que quiere salir del cuestionario?',
      message: 'Si sale, perderá las respuestas.',
      buttons: [
        {
          text: 'Permanecer',
          role: 'cancel',
          cssClass: 'secondary',
        }, {
          text: 'Salir',
          handler: () => {
            this.router.navigateByUrl('tabs/quest');
          }
        }
      ]
    }).then(alert => alert.present());
  }
}


