import { NgModule } from '@angular/core';
import { Routes, RouterModule } from '@angular/router';
import { EjerdietaPage } from './ejerdieta.page';
import { DietaComponent } from './dieta/dieta.component';
import { EjercicioComponent } from './ejercicio/ejercicio.component';

const routes: Routes = [
  {
    path: '',
    component: EjerdietaPage,
  },
  {
    path: 'dieta',
    loadChildren: () => import('./dieta/dieta.component').then( m => m.DietaComponent)
  },
  {
    path: 'ejercicio',
    loadChildren: () => import('./ejercicio/ejercicio.component').then( m => m.EjercicioComponent)
  }
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule],
})
export class EjerdietaPageRoutingModule {}
