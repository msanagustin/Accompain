import { NgModule } from '@angular/core';
import { Routes, RouterModule } from '@angular/router';

import { MiniCogPage } from './mini-cog.page';

const routes: Routes = [
  {
    path: '',
    component: MiniCogPage
  }
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule],
})
export class MiniCogPageRoutingModule {}
