import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';

import { IonicModule } from '@ionic/angular';

import { SymptomsmamaPageRoutingModule } from './symptomsmama-routing.module';

import { SymptomsmamaPage } from './symptomsmama.page';

import { ComponentesModule } from 'src/app/components/componentes.module';   // CAMBIO 22

@NgModule({
  imports: [
    ComponentesModule,
    CommonModule,
    FormsModule,
    IonicModule,
    SymptomsmamaPageRoutingModule
  ],
  declarations: [SymptomsmamaPage]
})
export class SymptomsmamaPageModule {}
