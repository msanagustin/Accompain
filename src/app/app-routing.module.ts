import { NgModule } from '@angular/core';
import { PreloadAllModules, RouterModule, Routes } from '@angular/router';

const routes: Routes = [
  {
    path: 'authentication',
    loadChildren: () => import('./authentication/authentication.module').then( m => m.AuthenticationPageModule)
  },
  {
    path: 'tabs',
    loadChildren: () => import('./tabs/tabs.module').then(m => m.TabsPageModule),
  },
  {
    path: 'quest',
    loadChildren: () => import('./quest/quest.module').then( m => m.QuestPageModule)
  },
  {
    path: 'bpi',
    loadChildren: () => import('./quest/bpi/bpi.module').then( m => m.BpiPageModule)
  },
  {
    path: 'qlq',
    loadChildren: () => import('./quest/qlq/qlq.module').then( m => m.QlqPageModule)
  },
  {
    path: 'qlqbr',
    loadChildren: () => import('./quest/qlqbr/qlqbr.module').then( m => m.QlqbrPageModule)
  },
  {
    // CAMBIO 20: cuestionario específico EORTC (el módulo sale de tipo_primario)
    path: 'eortc',
    loadChildren: () => import('./quest/eortc/eortc.module').then( m => m.EortcPageModule)
  },
  {
    path: 'symptoms',
    loadChildren: () => import('./quest/symptoms/symptoms.module').then( m => m.SymptomsPageModule)
  },
  {
    path: 'symptomsmama',
    loadChildren: () => import('./quest/symptomsmama/symptomsmama.module').then( m => m.SymptomsmamaPageModule)
  },
  {
    path: 'estetica',
    loadChildren: () => import('./quest/estetica/estetica.module').then( m => m.EsteticaPageModule)
  },
  {
    path: 'feedback',
    loadChildren: () => import('./quest/feedback/feedback.module').then( m => m.FeedbackPageModule)
  },
  {
    path: 'mini-cog',
    loadChildren: () => import('./quest/mini-cog/mini-cog.module').then( m => m.MiniCogPageModule)
  },
  {
    path: 'profile',
    loadChildren: () => import('./home/profile/profile.module').then( m => m.ProfilePageModule)
  },
  {
    path: 'diary',
    loadChildren: () => import('./home/diary/diary.module').then( m => m.DiaryPageModule)
  },
  {
    path: 'messages-inbox',
    pathMatch: 'full',
    loadChildren: () => import('./messages-inbox/messages-inbox.module').then( m => m.MessagesInboxPageModule)
  },
  {
    path: 'information',
    loadChildren: () => import('./home/information/information.module').then( m => m.InformationPageModule)
  },
  {
    path: 'ejerdieta',
    loadChildren: () => import('./home/ejerdieta/ejerdieta.module').then( m => m.EjerdietaPageModule)
  },
  {
    path: 'dieta',
    loadChildren: () => import('./home/ejerdieta/dieta/dieta.module').then( m => m.DietaComponentModule)
  },
  {
    path: 'ejercicio',
    loadChildren: () => import('./home/ejerdieta/ejercicio/ejercicio.module').then( m => m.EjercicioComponentModule)
  },
  {
    path: '',
    redirectTo: '/authentication',
    pathMatch: 'full'
  }
];
@NgModule({
  imports: [
    RouterModule.forRoot(routes, { preloadingStrategy: PreloadAllModules })
  ],
  exports: [RouterModule]
})
export class AppRoutingModule {}
