import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';

import { IonicModule } from '@ionic/angular';

import { SymptomsmamaPageRoutingModule } from './symptomsmama-routing.module';

import { SymptomsmamaPage } from './symptomsmama.page';

@NgModule({
  imports: [
    CommonModule,
    FormsModule,
    IonicModule,
    SymptomsmamaPageRoutingModule
  ],
  declarations: [SymptomsmamaPage]
})
export class SymptomsmamaPageModule {}
