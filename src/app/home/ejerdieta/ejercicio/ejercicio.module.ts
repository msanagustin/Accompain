import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { SwiperModule } from 'swiper/angular';

import { IonicModule } from '@ionic/angular';

import { EjercicioComponentRoutingModule } from './ejercicio-routing.module';

import { EjercicioComponent } from './ejercicio.component';

@NgModule({
  imports: [
    CommonModule,
    FormsModule,
    IonicModule,
    EjercicioComponentRoutingModule,
    SwiperModule
  ],
  declarations: [EjercicioComponent]
})
export class EjercicioComponentModule {}