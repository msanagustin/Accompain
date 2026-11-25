import { NgModule } from '@angular/core';
import { Routes, RouterModule } from '@angular/router';

import { SymptomsmamaPage } from './symptomsmama.page';

const routes: Routes = [
  {
    path: '',
    component: SymptomsmamaPage
  }
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule],
})
export class SymptomsmamaPageRoutingModule {}
