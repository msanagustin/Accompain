import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { SwiperModule } from 'swiper/angular';

import { IonicModule } from '@ionic/angular';

import { DietaComponentRoutingModule } from './dieta-routing.module';

import { DietaComponent } from './dieta.component';

@NgModule({
  imports: [
    CommonModule,
    FormsModule,
    IonicModule,
    DietaComponentRoutingModule,
    SwiperModule
  ],
  declarations: [DietaComponent]
})
export class DietaComponentModule {}