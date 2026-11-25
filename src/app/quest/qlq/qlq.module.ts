import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';

import { IonicModule } from '@ionic/angular';

import { QlqPageRoutingModule } from './qlq-routing.module';

import { QlqPage } from './qlq.page';

@NgModule({
  imports: [
    CommonModule,
    FormsModule,
    IonicModule,
    QlqPageRoutingModule
  ],
  declarations: [QlqPage]
})
export class QlqPageModule {}
