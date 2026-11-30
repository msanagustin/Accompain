import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';

import { IonicModule } from '@ionic/angular';

import { SymptomsPageRoutingModule } from './symptoms-routing.module';

import { SymptomsPage } from './symptoms.page';

import { ComponentesModule } from 'src/app/components/componentes.module';   // CAMBIO 22

@NgModule({
  imports: [
    ComponentesModule,
    CommonModule,
    FormsModule,
    IonicModule,
    SymptomsPageRoutingModule
  ],
  declarations: [SymptomsPage]
})
export class SymptomsPageModule {}
