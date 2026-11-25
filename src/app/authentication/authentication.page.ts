import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { timeout } from 'rxjs/operators';
import { AlertController, LoadingController } from '@ionic/angular';
import { AuthenticationService } from '../services/authentication/authentication.service';
import { StorageService } from '../services/storage/storage.service';
import { BiometriaService } from '../services/biometria/biometria.service';   // CAMBIO 11
import { AvisosService } from '../services/avisos/avisos.service';   // CAMBIO 14.3
import { RunnerService } from '../services/runner/runner.service';   // CAMBIO 16

@Component({
  selector: 'app-authentication',
  templateUrl: './authentication.page.html',
  styleUrls: ['./authentication.page.scss'],
})
export class AuthenticationPage implements OnInit {

  login_params = {
    user: '',
    password: ''
  }

  validate_data: boolean;
  mensajeLogin = '';   // CAMBIO 15.3: mensaje de error del login ('' = ninguno)
  biometriaLista = false;      // CAMBIO 11: hay huella/cara y un usuario recordado

  // CAMBIO 7: ayuda
  sinConexion: boolean = false;
  ayudaAbierta: string = null;
  menuAyuda = false;   // CAMBIO 8: el menú de ayuda empieza plegado
  // CAMBIO 15.2: tarjetas de ayuda, en este orden, una debajo de otra
  tarjetasAyuda = [
    { clave: 'conexion',   etiqueta: 'Sin conexión' },
    { clave: 'contrasena', etiqueta: 'Contraseña incorrecta' },
    { clave: 'olvido',     etiqueta: 'Olvidé la contraseña' },
    { clave: 'usuario',    etiqueta: 'No sé mi usuario' }
  ];
  ayudas: any = {
    conexion: {
      titulo: 'No hay conexión',
      pasos: [
        'Compruebe que tiene el WiFi o los datos móviles activados.',
        'Pruebe a acercarse al router, o cierre la aplicación y vuelva a abrirla.',
        'Si sigue sin funcionar, escriba al correo de soporte.'   // CAMBIO 15.2
      ]
    },
    contrasena: {
      titulo: 'La contraseña no es correcta',
      pasos: [
        'Escriba su número de usuario y su contraseña tal como se las entregaron, sin espacios.',
        'Revise las mayúsculas y las minúsculas.',
        'Si sigue sin entrar, escriba al correo de soporte.'   // CAMBIO 15.2
      ]
    },
    olvido: {
      titulo: 'He olvidado mi contraseña',
      pasos: [
        'Por seguridad, la contraseña solo la puede restablecer el equipo del hospital.',
        'Escriba al correo de soporte e indique su nombre.',   // CAMBIO 15.2
        'No envíe nunca su contraseña por mensaje.'
      ]
    },
    usuario: {
      titulo: 'No sé cuál es mi usuario',
      pasos: [
        'Su usuario es el número que le entregó el hospital al darle de alta en la aplicación.',
        'Si no lo encuentra o no lo recibió, escriba al correo de soporte.'   // CAMBIO 15.2
      ]
    }
  };

  // CAMBIO 15.1: al cerrar el desplegable principal se cierran también todas las tarjetas
  toggleMenuAyuda(): void {
    this.menuAyuda = !this.menuAyuda;
    if (!this.menuAyuda) {
      this.ayudaAbierta = null;
    }
  }

  toggleAyuda(clave: string): void {
    this.ayudaAbierta = this.ayudaAbierta === clave ? null : clave;
  }


  constructor(
    private authSrvc: AuthenticationService,
    private router: Router,
    private storage: StorageService,
    private biometriaSrvc: BiometriaService,   // CAMBIO 11
    private alertCntrl: AlertController,       // CAMBIO 11
    private avisosSrvc: AvisosService,         // CAMBIO 14.3
    private runnerSrvc: RunnerService,         // CAMBIO 16
    public loadingController: LoadingController
  ) {}

  ngOnInit() {}

  // CAMBIO 11: cada vez que se muestra el login se comprueba si se puede ofrecer el botón
  async ionViewWillEnter() {
    const hay = await this.biometriaSrvc.disponible();
    const usuario = await this.biometriaSrvc.usuarioRecordado();
    this.biometriaLista = hay && usuario !== '';
  }

  // Rueda: abrirRueda/cerrarRueda (cerrarRueda en todos los caminos, con try/finally)
  async login(){
    this.validate_data = true;
    this.sinConexion = false;   // CAMBIO 7
    this.mensajeLogin = '';     // CAMBIO 15.3: se limpia en cada intento

    var id = +(this.login_params.user);
    const password = this.login_params.password;

    try {
      //Icono de carga de datos
      await this.abrirRueda('Iniciando sesión..');

      let data: any;
      try {
        // timeout: si el servidor no contesta en 20 s, se trata como sin conexión
        data = await this.authSrvc.getUser(id).pipe(timeout(20000)).toPromise();
      } catch (error) {
        // CAMBIO 7: no se ha podido contactar con el servidor (o no ha contestado a tiempo)
        console.error('Error al iniciar sesión:', error);
        await this.cerrarRueda();
        this.sinConexion = true;
        this.mensajeLogin = 'Sin conexión. Revise su internet.';   // CAMBIO 15.3
        this.menuAyuda = true;   // CAMBIO 8: desplegar el menú para que se vea qué ayuda está abierta
        this.ayudaAbierta = 'conexion';
        return;
      }

      if (!Array.isArray(data) || data.length === 0 || data[0].contrasena != password) {
        //El usuario no existe o la contraseña no es correcta
        await this.cerrarRueda();
        this.validate_data = false;
        this.mensajeLogin = 'Usuario o contraseña incorrectos.';   // CAMBIO 15.3
        this.login_params = {
          user: '',
          password: ''
        };
        return;
      }

      // Login correcto: se cierra la rueda ANTES de navegar al menú
      await this.cerrarRueda();

      //Se accede a la pantalla principal de la aplicacion
      const usuario = this.login_params.user;
      await this.abrirSesion(usuario);   // CAMBIO 11 (contiene lo que había aquí)

      //Se inicializan los parametros
      this.validate_data = true;
      this.login_params = {
        user: '',
        password: ''
      };

      await this.ofrecerBiometria(usuario);   // CAMBIO 11: pregunta una sola vez
    } finally {
      await this.cerrarRueda();   // pase lo que pase, la rueda no se queda abierta
    }
  }

  // ===== Rueda de carga: se guarda la referencia y se cierra siempre con cerrarRueda() =====
  // (antes se cerraba con loadingController.dismiss() sin esperar a que apareciera, y si la
  //  respuesta llegaba muy rápido la rueda aparecía después y se quedaba encima de la pantalla)
  private loadingRef: HTMLIonLoadingElement = null;
  private ruedaCreandose: Promise<void> = null;

  private abrirRueda(mensaje: string, opciones: any = {}): Promise<void> {
    this.ruedaCreandose = (async () => {
      const loading = await this.loadingController.create({
        cssClass: 'my-custom-class',
        message: mensaje,
        mode: 'ios',
        ...opciones
      });
      this.loadingRef = loading;
      await loading.present();
    })();
    return this.ruedaCreandose;
  }

  private async cerrarRueda(): Promise<void> {
    try {
      if (this.ruedaCreandose) {
        await this.ruedaCreandose;   // si aún está apareciendo, se espera para poder cerrarla
      }
    } catch (e) {}
    this.ruedaCreandose = null;
    if (this.loadingRef) {
      const ref = this.loadingRef;
      this.loadingRef = null;
      try { await ref.dismiss(); } catch (e) {}
    }
  }

  // CAMBIO 11: abre la sesión (es exactamente lo que antes estaba dentro de login())
  private async abrirSesion(usuario: string): Promise<void> {
    await this.storage.setString('record_id', usuario); // Línea IMPORTANTE
    this.runnerSrvc.guardarUsuario(usuario);   // CAMBIO 16: sin esperar, nunca bloquea el login
    this.storage.setObject('scrHeight', window.innerHeight);
    this.storage.setObject('scrWidth', window.innerWidth);
    // CAMBIO 14.3: si se llegó aquí pulsando un aviso, se va a esa pantalla; si no, al menú como siempre
    this.avisosSrvc.sesionAbierta = true;
    const destino = this.avisosSrvc.destinoPendiente;
    if (destino) {
      this.avisosSrvc.destinoPendiente = null;
      this.router.navigateByUrl(destino);
    } else {
      this.router.navigateByUrl('tabs');
    }
  }

  // CAMBIO 11: tras entrar con contraseña, pregunta (solo si hay huella/cara y aún no está activada para este usuario)
  private async ofrecerBiometria(usuario: string): Promise<void> {
    const hay = await this.biometriaSrvc.disponible();
    const recordado = await this.biometriaSrvc.usuarioRecordado();
    if (!hay || recordado === usuario) {
      return;
    }
    const alert = await this.alertCntrl.create({
      header: 'Entrar más rápido',
      message: 'La próxima vez puede entrar con el desbloqueo de su móvil (huella, cara o código), sin escribir la contraseña. ¿Quiere activarlo?',
      mode: 'ios',
      buttons: [
        { text: 'Ahora no', role: 'cancel' },
        { text: 'Activar', handler: () => { this.biometriaSrvc.activar(usuario); } }
      ]
    });
    await alert.present();
  }

  // CAMBIO 11: botón "Entrar con huella / cara"
  async loginBiometrico(): Promise<void> {
    const usuario = await this.biometriaSrvc.usuarioRecordado();
    if (!usuario) {
      this.biometriaLista = false;
      return;
    }
    const ok = await this.biometriaSrvc.verificar();
    if (ok) {
      await this.abrirSesion(usuario);
    }
    // Si no ha ido bien, simplemente se queda en el login para escribir la contraseña
  }

  // CAMBIO 11: enlace "Dejar de usar acceso rápido"
  async dejarBiometria(): Promise<void> {
    await this.biometriaSrvc.desactivar();
    this.biometriaLista = false;
  }

}
