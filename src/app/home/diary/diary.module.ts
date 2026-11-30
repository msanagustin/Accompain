import { ComponentesModule } from 'src/app/components/componentes.module';
import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';

import { IonicModule } from '@ionic/angular';

import { DiaryPageRoutingModule } from './diary-routing.module';

import { SharedModule } from 'src/app/shared/shared.module';

import { DiaryPage } from './diary.page';
import { EvaComponent } from 'src/app/home/diary/eva/eva.component';
import { MedicationComponent } from 'src/app/home/diary/medication/medication.component';
//import { FeedbackComponent } from './feedback/feedback.component';


@NgModule({
  imports: [
    ComponentesModule,
    CommonModule,
    FormsModule,
    ReactiveFormsModule,
    IonicModule,
    DiaryPageRoutingModule,
    SharedModule,
  ],
  declarations: [DiaryPage, MedicationComponent, EvaComponent],
  providers: []
})
export class DiaryPageModule {}
