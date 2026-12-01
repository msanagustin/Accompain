import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { QuestPage } from './quest.page';
import { DiaADiaPage } from './dia-a-dia/dia-a-dia.page';


const routes: Routes = [
  {
    path: '',
    component: QuestPage,
  },
  {
    path: 'dia-a-dia',   // CAMBIO 30
    component: DiaADiaPage,
  },
  {
    path: 'qlq',
    loadChildren: () => import('./qlq/qlq.module').then( m => m.QlqPageModule)
  },
  {
    path: 'qlqbr',
    loadChildren: () => import('./qlqbr/qlqbr.module').then( m => m.QlqbrPageModule)
  },
  {
    path: 'bpi',
    loadChildren: () => import('./bpi/bpi.module').then( m => m.BpiPageModule)
  },
  {
    path: 'symptoms',
    loadChildren: () => import('./symptoms/symptoms.module').then( m => m.SymptomsPageModule)
  },
  {
    path: 'symptomsmama',
    loadChildren: () => import('./symptomsmama/symptomsmama.module').then( m => m.SymptomsmamaPageModule)
  },
  {
    path: 'estetica',
    loadChildren: () => import('./estetica/estetica.module').then( m => m.EsteticaPageModule)
  },
  {
    path: 'mini-cog',
    loadChildren: () => import('./mini-cog/mini-cog.module').then( m => m.MiniCogPageModule)
  },
  {
    path: 'feedback',
    loadChildren: () => import('./feedback/feedback.module').then( m => m.FeedbackPageModule)
  }
];


@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule]
})
export class QuestPageRoutingModule {}
