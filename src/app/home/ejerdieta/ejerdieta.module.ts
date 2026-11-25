import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { SwiperModule } from 'swiper/angular';

import { IonicModule } from '@ionic/angular';

import { EjerdietaPageRoutingModule } from './ejerdieta-routing.module';

import { EjerdietaPage } from './ejerdieta.page';

@NgModule({
  imports: [
    CommonModule,
    FormsModule,
    IonicModule,
    EjerdietaPageRoutingModule,
    SwiperModule
  ],
  declarations: [EjerdietaPage]
})
export class EjerdietaPageModule {}
