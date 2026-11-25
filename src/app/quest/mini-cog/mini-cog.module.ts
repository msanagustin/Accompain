import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { SwiperModule } from 'swiper/angular';

import { IonicModule } from '@ionic/angular';

import { MiniCogPageRoutingModule } from './mini-cog-routing.module';

import { MiniCogPage } from './mini-cog.page';

@NgModule({
  imports: [
    CommonModule,
    FormsModule,
    IonicModule,
    MiniCogPageRoutingModule,
    SwiperModule
  ],
  declarations: [MiniCogPage]
})

export class MiniCogPageModule {}
