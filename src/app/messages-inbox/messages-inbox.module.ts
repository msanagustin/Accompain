import { ComponentesModule } from 'src/app/components/componentes.module';
import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';

import { IonicModule } from '@ionic/angular';

import { MessagesInboxPageRoutingModule } from './messages-inbox-routing.module';

import { MessagesInboxPage } from './messages-inbox.page';
import { MessageComponent } from './message/message.component';

@NgModule({
  imports: [
    ComponentesModule,
    CommonModule,
    FormsModule,
    IonicModule,
    MessagesInboxPageRoutingModule
  ],
  declarations: [MessagesInboxPage, MessageComponent]
})
export class MessagesInboxPageModule {}
