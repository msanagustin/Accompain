import { Component, OnInit } from '@angular/core';
import { ModalController } from '@ionic/angular';
import { Router } from '@angular/router';
import SwiperCore, { Autoplay, Keyboard, Pagination, Scrollbar, Zoom } from 'swiper';
import { QuestService } from 'src/app/services/quest/quest.service';
import { DietaComponent } from './dieta/dieta.component';
import { ActivatedRoute } from '@angular/router';
import { EjercicioComponent } from './ejercicio/ejercicio.component';



SwiperCore.use([Autoplay, Keyboard, Pagination, Scrollbar, Zoom]);

@Component({
  selector: 'app-ejerdieta',
  templateUrl: './ejerdieta.page.html',
  styleUrls: ['./ejerdieta.page.scss'],
})
export class EjerdietaPage implements OnInit {
  tipoPrimario: number = 0;

  constructor(
    private modalCntrl: ModalController, 
    private questSrvc: QuestService,
    private router: Router,
    private activatedRoute: ActivatedRoute

  ) { }

  ngOnInit() { 
    this.questSrvc.getStorage().then(() => {
      this.questSrvc.getPatientData().then((data) => {
        // Asignar el valor de tipoPrimario dinámicamente desde los datos del paciente
        this.tipoPrimario = Array.isArray(data) ? data[0].tipo_primario : data.tipo_primario;
        console.log("tipoPrimario:", this.tipoPrimario);
      });
    });
  }


  // Método para abrir DietaComponent como modal
  async presentDietaModal() {
    const modal = await this.modalCntrl.create({
      component: DietaComponent,
      cssClass: 'full-screen-modal'
    });
    return await modal.present();
  }

  // Método para navegar a DietaComponent como página normal
  goToDietaPage() {
    this.router.navigate(['dieta']), { relativeTo: this.activatedRoute };
  }

  async presentEjercicioModal() {
    const modal = await this.modalCntrl.create({
      component: EjercicioComponent,
      cssClass: 'full-screen-modal'
    });
    return await modal.present();
  }

  // Método para navegar a EjercicioComponent como página normal
  goToEjercicioPage() {
    this.router.navigate(['ejercicio']), { relativeTo: this.activatedRoute };
  }
}
  
//   async openModalInfo() {

//     const modal = await this.modalCtrl.create({
//       component: ModalLegalComponent,
//     });
//     return await modal.present();
//   }
