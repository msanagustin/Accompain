import { NgModule } from '@angular/core';
import { Routes, RouterModule } from '@angular/router';

import { QlqPage } from './qlq.page';

const routes: Routes = [
  {
    path: '',
    component: QlqPage
  }
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule],
})
export class QlqPageRoutingModule {}
