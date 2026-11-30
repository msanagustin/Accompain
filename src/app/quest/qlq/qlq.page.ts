import { Component, Injector } from '@angular/core';
import { Observable } from 'rxjs';
import { QlqService } from 'src/app/services/qlq/qlq.service';
import { CuestionarioBase } from 'src/app/shared/cuestionario/cuestionario-base';

// CAMBIO 22: una pregunta por pantalla (lo común está en CuestionarioBase)
@Component({
  selector: 'app-qlq',
  templateUrl: './qlq.page.html',
  styleUrls: ['./qlq.page.scss'],
})
export class QlqPage extends CuestionarioBase {
  clave = 'qlq';
  numero = 2;
  titulo = 'Calidad de vida';
  campoFecha = 'fecha_qlq';
  permiteVacias = false;

  constructor(inj: Injector, private srvc: QlqService) {
    super(inj);
  }

  protected obtenerPreguntas(): Observable<any> {
    return this.srvc.getQlqQuestions();
  }

  protected publicar(datos: any): Promise<void> {
    return this.srvc.postQlqForm(datos);
  }
}
