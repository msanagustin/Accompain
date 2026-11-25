import { NgModule } from '@angular/core';
import { Routes, RouterModule } from '@angular/router';

import { DietaComponent } from './dieta.component';

const routes: Routes = [
  {
    path: '',
    component: DietaComponent
  }
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule],
})
export class DietaComponentRoutingModule {}
