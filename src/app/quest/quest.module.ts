import { IonicModule } from '@ionic/angular';
import { RouterModule } from '@angular/router';
import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { QuestPage } from './quest.page';
import { DiaADiaPage } from './dia-a-dia/dia-a-dia.page';
import { ComponentesModule } from 'src/app/components/componentes.module';
import { NativeAudio } from '@ionic-native/native-audio/ngx';

import { QuestPageRoutingModule } from './quest-routing.module';

@NgModule({
  imports: [
    ComponentesModule,
    IonicModule,
    CommonModule,
    FormsModule,
    RouterModule.forChild([{ path: '', component: QuestPage }]),
    QuestPageRoutingModule
  ],
  declarations: [QuestPage, DiaADiaPage],
  providers: [NativeAudio]
})
export class QuestPageModule {}
