import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';

import { IonicModule } from '@ionic/angular';

import { MessagesInboxPageRoutingModule } from './messages-inbox-routing.module';

import { MessagesInboxPage } from './messages-inbox.page';
import { MessageComponent } from './message/message.component';

@NgModule({
  imports: [
    CommonModule,
    FormsModule,
    IonicModule,
    MessagesInboxPageRoutingModule
  ],
  declarations: [MessagesInboxPage, MessageComponent]
})
export class MessagesInboxPageModule {}
