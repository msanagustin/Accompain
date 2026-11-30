import { DataService } from './../../services/data/data.service';
import { DatetimeService } from './../../services/datetime/datetime.service';
import { BpiService } from './../../services/bpi/bpi.service';
import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { IonicModule } from '@ionic/angular';
import { BpiPageRoutingModule } from './bpi-routing.module';
import { BpiPage } from './bpi.page';
import { SharedModule } from 'src/app/shared/shared.module';
import { BodyImageComponent } from './body-image/body-image.component';

import { ComponentesModule } from 'src/app/components/componentes.module';   // CAMBIO 22

@NgModule({
  imports: [
    ComponentesModule,
    CommonModule,
    FormsModule,
    ReactiveFormsModule,
    IonicModule,
    BpiPageRoutingModule,
    SharedModule
  ],
  declarations: [BpiPage, BodyImageComponent],
  providers: [BpiService, DatetimeService, DataService]
})
export class BpiPageModule {}
