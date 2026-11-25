import { Component, ViewChild} from '@angular/core';

import { AlertController, Platform, IonRouterOutlet } from '@ionic/angular';
import { SplashScreen } from '@ionic-native/splash-screen/ngx';
import { StatusBar } from '@ionic-native/status-bar/ngx';
import { StorageService } from './services/storage/storage.service';

import { Location } from '@angular/common';
import { Router } from '@angular/router';
import { AvisosService } from './services/avisos/avisos.service';   // CAMBIO 10


@Component({
  selector: 'app-root',
  templateUrl: 'app.component.html',
  styleUrls: ['app.component.scss']
})
export class AppComponent {

  @ViewChild(IonRouterOutlet, { static : true}) routerOutlet: IonRouterOutlet;

  constructor(
    private platform: Platform,
    private splashScreen: SplashScreen,
    private statusBar: StatusBar,
    private storage: StorageService,
    private alertController: AlertController,
    private router: Router,
    private location: Location,
    private avisosSrvc: AvisosService)   // CAMBIO 10
   {
    this.initializeApp();
    this.storage.init();
    //this.backButtonEvent();
   }


  initializeApp() {
    this.platform.ready().then(() => {
      this.statusBar.styleDefault();
      this.splashScreen.hide();
      this.avisosSrvc.iniciar();   // CAMBIO 10
  
      this.platform.backButton.subscribeWithPriority(9999, () => {
        const url = this.router.url;
        console.log('🔙 Botón atrás presionado - URL actual:', url);
  
        // Si estás en cualquier sitio excepto tabs/home
        if (url !== '/tabs/home') {
          this.router.navigateByUrl('/tabs/home');
        }
  
        // Si ya estás en tabs/home, NO HACE NADA (no cierra la app)
      });
    });
  }
  
  
  
  
  
  
  
}
