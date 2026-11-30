import { Component, Injector } from '@angular/core';
import { Observable } from 'rxjs';
import { EsteticaService } from 'src/app/services/estetica/estetica.service';
import { CuestionarioBase } from 'src/app/shared/cuestionario/cuestionario-base';

// CAMBIO 22: una pregunta por pantalla (lo común está en CuestionarioBase)
@Component({
  selector: 'app-estetica',
  templateUrl: './estetica.page.html',
  styleUrls: ['./estetica.page.scss'],
})
export class EsteticaPage extends CuestionarioBase {
  clave = 'estetica';
  numero = 7;
  titulo = 'Valoración estética';
  campoFecha = 'fecha_estetica';
  permiteVacias = true;

  constructor(inj: Injector, private srvc: EsteticaService) {
    super(inj);
  }

  protected obtenerPreguntas(): Observable<any> {
    return this.srvc.getEsteticaQuestions();
  }

  protected publicar(datos: any): Promise<void> {
    return this.srvc.postEsteticaForm(datos);
  }
}
