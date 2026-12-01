import { Component, OnDestroy, OnInit } from '@angular/core';
import { NavigationEnd, Router } from '@angular/router';
import { Subscription } from 'rxjs';
import { QuestService, TarjetaCuestionario } from '../services/quest/quest.service';
import { MODULO_ONCOGERIATRICO_VISIBLE, PARTES_MODULO } from '../const/oncogeriatrico';   // CAMBIO 30
import { AvisosService } from '../services/avisos/avisos.service';   // CAMBIO 10

// CAMBIO 23: tarjetas como las del Diario, con las disponibles primero
@Component({
  selector: 'app-quest',
  templateUrl: 'quest.page.html',
  styleUrls: ['quest.page.scss']
})
export class QuestPage implements OnInit, OnDestroy {

  abiertas: TarjetaCuestionario[] = [];
  tarjetas: TarjetaCuestionario[] = [];
  cargado = false;
  readonly verModulo = MODULO_ONCOGERIATRICO_VISIBLE;
  readonly numPartes = PARTES_MODULO.length;
  error = false;
  private sub: Subscription;

  constructor(private questSrvc: QuestService, private avisosSrvc: AvisosService, private router: Router) {}

  ngOnInit() {
    this.sub = this.router.events.subscribe(e => {
      if (e instanceof NavigationEnd && e.urlAfterRedirects.startsWith('/tabs/quest')) {
        this.cargar();
      }
    });
    this.cargar();
  }

  ngOnDestroy() {
    this.sub.unsubscribe();
  }

  ionViewDidLeave() {
    this.questSrvc.postEnableState();
  }

  async cargar(event?: any): Promise<void> {
    try {
      await this.questSrvc.actualizar();
      this.abiertas = this.questSrvc.tarjetas.filter(t => t.abierto);
      this.tarjetas = [...this.abiertas, ...this.questSrvc.tarjetas.filter(t => !t.abierto)];
      this.error = false;
      this.cargado = true;
      // CAMBIO 10: reprograma los avisos del móvil
      this.avisosSrvc.reprogramar(this.questSrvc.periodos, this.questSrvc.indices, this.questSrvc.tipo_primario, this.questSrvc.getEnableInfo());
    } catch (err) {
      this.error = !this.cargado;
      console.error('No se pudieron cargar los cuestionarios');
    }
    if (event) {
      event.target.complete();
    }
  }
}
