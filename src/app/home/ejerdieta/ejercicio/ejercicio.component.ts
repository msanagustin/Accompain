import { Component, OnInit } from '@angular/core';
import { ModalController } from '@ionic/angular';
import SwiperCore, { Autoplay, Keyboard, Pagination, Scrollbar, Zoom } from 'swiper';
import { QuestService } from 'src/app/services/quest/quest.service';
import { GrupoCancerService } from 'src/app/services/grupo-cancer/grupo-cancer.service';
import { EjerdietaPageRoutingModule } from '../ejerdieta-routing.module';

SwiperCore.use([Autoplay, Keyboard, Pagination, Scrollbar, Zoom]);

@Component({
  selector: 'app-ejercicio',
  templateUrl: './ejercicio.component.html',
  styleUrls: ['./ejercicio.component.scss'],
})
export class EjercicioComponent implements OnInit {
  tipoPrimario: number = 0;
  nombreCancer = 'cáncer';   // según tipo_primario (mismo mapa que Información); genérico mientras carga

  constructor(private modalCtrl: ModalController, private questSrvc: QuestService, private grupoSrvc: GrupoCancerService) { }

  ngOnInit() { 
    this.questSrvc.getStorage().then(() => {
      this.questSrvc.getPatientData().then((data) => {
        // Asignar el valor de tipoPrimario dinámicamente desde los datos del paciente
        this.tipoPrimario = Array.isArray(data) ? data[0].tipo_primario : data.tipo_primario;
        console.log("tipoPrimario:", this.tipoPrimario);
        this.nombreCancer = this.grupoSrvc.nombreCancer(this.tipoPrimario);
      });
    });
  }
}