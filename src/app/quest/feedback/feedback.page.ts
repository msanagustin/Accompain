import { Component, Injector } from '@angular/core';
import { Observable } from 'rxjs';
import { FeedbackService } from 'src/app/services/feedback/feedback.service';
import { CuestionarioBase } from 'src/app/shared/cuestionario/cuestionario-base';

// CAMBIO 22: una pregunta por pantalla (lo común está en CuestionarioBase)
@Component({
  selector: 'app-feedback',
  templateUrl: './feedback.page.html',
  styleUrls: ['./feedback.page.scss'],
})
export class FeedbackPage extends CuestionarioBase {
  clave = 'feedback';
  numero = 8;
  titulo = 'Su opinión';
  campoFecha = 'fecha_usabilidad';
  permiteVacias = false;

  constructor(inj: Injector, private srvc: FeedbackService) {
    super(inj);
  }

  protected obtenerPreguntas(): Observable<any> {
    return this.srvc.getFeedbackQuestions();
  }

  protected publicar(datos: any): Promise<void> {
    return this.srvc.postFeedbackForm(datos);
  }

  // Cada número lleva su significado al lado (antes había que mirar una leyenda)
  protected preparar(preguntas: any[]): void {
    const significado = ['Totalmente en desacuerdo', 'En desacuerdo', 'Ni de acuerdo ni en desacuerdo', 'De acuerdo', 'Totalmente de acuerdo'];
    preguntas.forEach(q => q.answers.forEach((a: any) => a.option = a.redcap_value + ' · ' + significado[a.redcap_value - 1]));
  }
}
