import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';

import { IonicModule } from '@ionic/angular';

import { EortcPageRoutingModule } from './eortc-routing.module';

import { EortcPage } from './eortc.page';

// CAMBIO 20
import { ComponentesModule } from 'src/app/components/componentes.module';   // CAMBIO 22

@NgModule({
  imports: [
    ComponentesModule,
    CommonModule,
    FormsModule,
    IonicModule,
    EortcPageRoutingModule
  ],
  declarations: [EortcPage]
})
export class EortcPageModule {}
