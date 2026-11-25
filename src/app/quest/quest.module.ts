import { IonicModule } from '@ionic/angular';
import { RouterModule } from '@angular/router';
import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { QuestPage } from './quest.page';
import { NativeAudio } from '@ionic-native/native-audio/ngx';

import { QuestPageRoutingModule } from './quest-routing.module';

@NgModule({
  imports: [
    IonicModule,
    CommonModule,
    FormsModule,
    RouterModule.forChild([{ path: '', component: QuestPage }]),
    QuestPageRoutingModule
  ],
  declarations: [QuestPage],
  providers: [NativeAudio]
})
export class QuestPageModule {}
