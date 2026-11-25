import { NgModule } from '@angular/core';
import { Routes, RouterModule } from '@angular/router';

import { EortcPage } from './eortc.page';

const routes: Routes = [
  {
    path: '',
    component: EortcPage
  }
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule],
})
export class EortcPageRoutingModule {}
