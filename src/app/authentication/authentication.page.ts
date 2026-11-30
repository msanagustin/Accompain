import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { timeout } from 'rxjs/operators';
import { AlertController, LoadingController } from '@ionic/angular';
import { AuthenticationService } from '../services/authentication/authentication.service';
import { StorageService } from '../services/storage/storage.service';
import { BiometriaService } from '../services/biometria/biometria.service';   // CAMBIO 11
import { AvisosService } from '../services/avisos/avisos.service';   // CAMBIO 14.3
import { SoporteService } from '../services/soporte/soporte.service';   // CAMBIO 23
import { SessionService } from '../services/session/session.service';   // CAMBIO 22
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
  // CAMBIO 22
  verClave = false;
  verFormulario = false;   // con acceso rápido, el formulario se abre solo si se pide
  entrando = false;
  mensajeRapido = '';
  caducada = false;

  mensajeLogin = '';   // CAMBIO 15.3: mensaje de error del login ('' = ninguno)
  biometriaLista = false;      // CAMBIO 11: hay huella/cara y un usuario recordado

  // CAMBIO 7: ayuda
  sinConexion: boolean = false;
  ayudaAbierta: string = null;
  menuAyuda = false;   // CAMBIO 8: el menú de ayuda empieza plegado
  // CAMBIO 15.2: tarjetas de ayuda, en este orden, una debajo de otra
  tarjetasAyuda = [
    { clave: 'usuario',    etiqueta: 'No sé mi usuario', icono: 'person-outline' },
    { clave: 'olvido',     etiqueta: 'He olvidado la contraseña', icono: 'key-outline' },
    { clave: 'contrasena', etiqueta: 'Me dice que no es correcta', icono: 'close-circle-outline' },
    { clave: 'conexion',   etiqueta: 'Me dice que no hay conexión', icono: 'wifi-outline' }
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
    private sessionSrvc: SessionService,       // CAMBIO 22
    public soporte: SoporteService,            // CAMBIO 23
    public loadingController: LoadingController
  ) {}

  ngOnInit() {}

  // CAMBIO 11: cada vez que se muestra el login se comprueba si se puede ofrecer el botón
  async ionViewWillEnter() {
    const hay = await this.biometriaSrvc.disponible();
    const usuario = await this.biometriaSrvc.usuarioRecordado();
    this.biometriaLista = hay && usuario !== '';
    try {
      this.caducada = sessionStorage.getItem('sesion_caducada') === '1';
      sessionStorage.removeItem('sesion_caducada');
    } catch (e) {}
  }

  // Rueda: abrirRueda/cerrarRueda (cerrarRueda en todos los caminos, con try/finally)
  async login(){
    if (this.entrando) {
      return;   // evita entrar dos veces si se pulsa varias veces
    }
    this.entrando = true;
    this.caducada = false;
    try {
      await this.hacerLogin();
    } finally {
      this.entrando = false;
    }
  }

  private async hacerLogin() {
    this.validate_data = true;
    this.sinConexion = false;   // CAMBIO 7
    this.mensajeLogin = '';     // CAMBIO 15.3: se limpia en cada intento

    const escrito = String(this.login_params.user || '').trim();
    const password = this.login_params.password;
    if (!escrito || !password) {
      this.mensajeLogin = 'Escriba su usuario y su contraseña.';
      return;
    }
    if (!/^\d+$/.test(escrito)) {
      this.mensajeLogin = 'El usuario es un número. Revíselo, por favor.';
      return;
    }
    this.login_params.user = escrito;
    var id = +escrito;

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
        this.login_params.password = '';   // se conserva el usuario: no hay que escribirlo otra vez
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
    // CAMBIO 22: si la sesión anterior quedó abierta (se cerró la app sin salir), se registra su cierre
    await this.sessionSrvc.cerrarSesionAnterior();
    await this.storage.setString('record_id', usuario); // Línea IMPORTANTE
    this.runnerSrvc.guardarUsuario(usuario);   // CAMBIO 16: sin esperar, nunca bloquea el login
    this.storage.setObject('scrHeight', window.innerHeight);
    this.storage.setObject('scrWidth', window.innerWidth);
    // CAMBIO 14.3: si se llegó aquí pulsando un aviso, se va a esa pantalla; si no, al menú como siempre
    this.avisosSrvc.sesionAbierta = true;
    this.sessionSrvc.marcarActividad(true);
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
      message: 'La próxima vez puede entrar con su huella, su cara o el código del móvil, sin escribir la contraseña. ¿Quiere activarlo?',
      mode: 'ios',
      buttons: [
        { text: 'Ahora no', role: 'cancel' },
        { text: 'Sí, activarlo', handler: () => { this.biometriaSrvc.activar(usuario); } }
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
    this.mensajeRapido = '';
    const ok = await this.biometriaSrvc.verificar();
    if (!ok) {
      this.mensajeRapido = 'No se ha podido comprobar. Inténtelo otra vez o entre con su usuario y contraseña.';
      return;
    }
    this.entrando = true;
    try {
      await this.abrirSesion(usuario);
    } finally {
      this.entrando = false;
    }
  }

  // CAMBIO 11: enlace "Dejar de usar acceso rápido"
  async dejarBiometria(): Promise<void> {
    const alert = await this.alertCntrl.create({
      mode: 'ios',
      header: 'Dejar de usar el acceso rápido',
      message: 'La próxima vez tendrá que escribir su usuario y su contraseña.',
      buttons: [
        { text: 'No, mantenerlo', role: 'cancel' },
        { text: 'Sí, quitarlo', handler: async () => {
          await this.biometriaSrvc.desactivar();
          this.biometriaLista = false;
          this.menuAyuda = false;
        } }
      ]
    });
    await alert.present();
  }

}
