import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { SwiperModule } from 'swiper/angular';

import { IonicModule } from '@ionic/angular';

import { InformationPageRoutingModule } from './information-routing.module';

import { InformationPage } from './information.page';
import { ModalPrivacidadComponent } from './modal-privacidad/modal-privacidad.component';   // CAMBIO 12.2

@NgModule({
  imports: [
    CommonModule,
    FormsModule,
    IonicModule,
    InformationPageRoutingModule,
    SwiperModule
  ],
  declarations: [InformationPage, ModalPrivacidadComponent]
})
export class InformationPageModule {}
