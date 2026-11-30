import { NgModule } from '@angular/core';
import { SesionGuard } from './guards/sesion.guard';   // CAMBIO 21
import { PreloadAllModules, RouterModule, Routes } from '@angular/router';

const routes: Routes = [
  {
    path: 'authentication',
    loadChildren: () => import('./authentication/authentication.module').then( m => m.AuthenticationPageModule)
  },
  {
    path: 'tabs',
    canActivate: [SesionGuard],
    loadChildren: () => import('./tabs/tabs.module').then(m => m.TabsPageModule),
  },
  {
    path: 'quest',
    canActivate: [SesionGuard],
    loadChildren: () => import('./quest/quest.module').then( m => m.QuestPageModule)
  },
  {
    path: 'bpi',
    canActivate: [SesionGuard],
    loadChildren: () => import('./quest/bpi/bpi.module').then( m => m.BpiPageModule)
  },
  {
    path: 'qlq',
    canActivate: [SesionGuard],
    loadChildren: () => import('./quest/qlq/qlq.module').then( m => m.QlqPageModule)
  },
  {
    path: 'qlqbr',
    canActivate: [SesionGuard],
    loadChildren: () => import('./quest/qlqbr/qlqbr.module').then( m => m.QlqbrPageModule)
  },
  {
    // CAMBIO 20: cuestionario específico EORTC (el módulo sale de tipo_primario)
    path: 'eortc',
    canActivate: [SesionGuard],
    loadChildren: () => import('./quest/eortc/eortc.module').then( m => m.EortcPageModule)
  },
  {
    path: 'symptoms',
    canActivate: [SesionGuard],
    loadChildren: () => import('./quest/symptoms/symptoms.module').then( m => m.SymptomsPageModule)
  },
  {
    path: 'symptomsmama',
    canActivate: [SesionGuard],
    loadChildren: () => import('./quest/symptomsmama/symptomsmama.module').then( m => m.SymptomsmamaPageModule)
  },
  {
    path: 'estetica',
    canActivate: [SesionGuard],
    loadChildren: () => import('./quest/estetica/estetica.module').then( m => m.EsteticaPageModule)
  },
  {
    path: 'feedback',
    canActivate: [SesionGuard],
    loadChildren: () => import('./quest/feedback/feedback.module').then( m => m.FeedbackPageModule)
  },
  {
    path: 'mini-cog',
    canActivate: [SesionGuard],
    loadChildren: () => import('./quest/mini-cog/mini-cog.module').then( m => m.MiniCogPageModule)
  },
  {
    path: 'profile',
    canActivate: [SesionGuard],
    loadChildren: () => import('./home/profile/profile.module').then( m => m.ProfilePageModule)
  },
  {
    path: 'diary',
    canActivate: [SesionGuard],
    loadChildren: () => import('./home/diary/diary.module').then( m => m.DiaryPageModule)
  },
  {
    path: 'messages-inbox',
    canActivate: [SesionGuard],
    pathMatch: 'full',
    loadChildren: () => import('./messages-inbox/messages-inbox.module').then( m => m.MessagesInboxPageModule)
  },
  {
    path: 'information',
    canActivate: [SesionGuard],
    loadChildren: () => import('./home/information/information.module').then( m => m.InformationPageModule)
  },
  {
    path: 'ejerdieta',
    canActivate: [SesionGuard],
    loadChildren: () => import('./home/ejerdieta/ejerdieta.module').then( m => m.EjerdietaPageModule)
  },
  {
    path: 'dieta',
    canActivate: [SesionGuard],
    loadChildren: () => import('./home/ejerdieta/dieta/dieta.module').then( m => m.DietaComponentModule)
  },
  {
    path: 'ejercicio',
    canActivate: [SesionGuard],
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
