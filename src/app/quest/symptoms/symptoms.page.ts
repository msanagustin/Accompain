import { Component, Injector } from '@angular/core';
import { Observable } from 'rxjs';
import { SymptomsService } from 'src/app/services/symptoms/symptoms.service';
import { CuestionarioBase } from 'src/app/shared/cuestionario/cuestionario-base';

// CAMBIO 22: una pregunta por pantalla (lo común está en CuestionarioBase)
@Component({
  selector: 'app-symptoms',
  templateUrl: './symptoms.page.html',
  styleUrls: ['./symptoms.page.scss'],
})
export class SymptomsPage extends CuestionarioBase {
  clave = 'sintomas';
  numero = 3;
  titulo = 'Síntomas';
  campoFecha = 'fecha_sintomas';
  permiteVacias = false;

  constructor(inj: Injector, private srvc: SymptomsService) {
    super(inj);
  }

  protected obtenerPreguntas(): Observable<any> {
    return this.srvc.getSymptomsQuestions();
  }

  protected publicar(datos: any): Promise<void> {
    return this.srvc.postSymptomsForm(datos);
  }
}
