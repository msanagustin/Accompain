import { Component, Injector } from '@angular/core';
import { Observable } from 'rxjs';
import { SymptomsmamaService } from 'src/app/services/symptomsmama/symptomsmama.service';
import { CuestionarioBase } from 'src/app/shared/cuestionario/cuestionario-base';

// CAMBIO 22: una pregunta por pantalla (lo común está en CuestionarioBase)
@Component({
  selector: 'app-symptomsmama',
  templateUrl: './symptomsmama.page.html',
  styleUrls: ['./symptomsmama.page.scss'],
})
export class SymptomsmamaPage extends CuestionarioBase {
  clave = 'sintomasmama';
  numero = 6;
  titulo = 'Síntomas';
  campoFecha = 'fecha_sintomas_mama';
  permiteVacias = true;

  constructor(inj: Injector, private srvc: SymptomsmamaService) {
    super(inj);
  }

  protected obtenerPreguntas(): Observable<any> {
    return this.srvc.getSymptomsmamaQuestions();
  }

  protected publicar(datos: any): Promise<void> {
    return this.srvc.postSymptomsmamaForm(datos);
  }
}
