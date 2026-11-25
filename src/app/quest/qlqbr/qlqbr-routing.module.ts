import { NgModule } from '@angular/core';
import { Routes, RouterModule } from '@angular/router';

import { QlqbrPage } from './qlqbr.page';

const routes: Routes = [
  {
    path: '',
    component: QlqbrPage
  }
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule],
})
export class QlqbrPageRoutingModule {}