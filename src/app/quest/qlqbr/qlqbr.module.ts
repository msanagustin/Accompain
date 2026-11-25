import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';

import { IonicModule } from '@ionic/angular';

import { QlqbrPageRoutingModule } from './qlqbr-routing.module';

import { QlqbrPage } from './qlqbr.page';

@NgModule({
  imports: [
    CommonModule,
    FormsModule,
    IonicModule,
    QlqbrPageRoutingModule
  ],
  declarations: [QlqbrPage]
})
export class QlqbrPageModule {}