import { Injectable } from '@angular/core';
import { CanActivate, Router, UrlTree } from '@angular/router';
import { AvisosService } from '../services/avisos/avisos.service';

// CAMBIO 21: ninguna pantalla se abre sin haber iniciado sesión en esta ejecución de la app
@Injectable({ providedIn: 'root' })
export class SesionGuard implements CanActivate {

  constructor(private avisosSrvc: AvisosService, private router: Router) {}

  canActivate(): boolean | UrlTree {
    return this.avisosSrvc.sesionAbierta ? true : this.router.parseUrl('/authentication');
  }
}
