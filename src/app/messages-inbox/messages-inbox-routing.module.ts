import { NgModule } from '@angular/core';
import { Routes, RouterModule } from '@angular/router';

import { MessagesInboxPage } from './messages-inbox.page';
import { MessageComponent } from './message/message.component';

const routes: Routes = [
  {
    path: '',
    component: MessagesInboxPage
  },
  {
    path:':emailId',
    component: MessageComponent
  }
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule],
})
export class MessagesInboxPageRoutingModule {}
