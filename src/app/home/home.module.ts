import { PatientService } from '../services/patient/patient.service';
import { IonicModule } from '@ionic/angular';
import { ComponentesModule } from 'src/app/components/componentes.module';
import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { HomePage } from './home.page';

import { HomePageRoutingModule } from './home-routing.module';

@NgModule({
  imports: [
    ComponentesModule,
    IonicModule,
    CommonModule,
    FormsModule,
    HomePageRoutingModule,
  ],
  declarations: [HomePage],
  providers: [PatientService],
})
export class HomePageModule {}
