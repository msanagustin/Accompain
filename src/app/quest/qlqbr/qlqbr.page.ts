import { Component, Injector } from '@angular/core';
import { Observable } from 'rxjs';
import { QlqbrService } from 'src/app/services/qlqbr/qlqbr.service';
import { CuestionarioBase } from 'src/app/shared/cuestionario/cuestionario-base';

// CAMBIO 22: una pregunta por pantalla (lo común está en CuestionarioBase)
@Component({
  selector: 'app-qlqbr',
  templateUrl: './qlqbr.page.html',
  styleUrls: ['./qlqbr.page.scss'],
})
export class QlqbrPage extends CuestionarioBase {
  clave = 'qlqbr';
  numero = 5;
  titulo = 'Calidad de vida';
  campoFecha = 'fecha_qlqbr';
  permiteVacias = true;

  constructor(inj: Injector, private srvc: QlqbrService) {
    super(inj);
  }

  protected obtenerPreguntas(): Observable<any> {
    return this.srvc.getQlqbrQuestions();
  }

  protected publicar(datos: any): Promise<void> {
    return this.srvc.postQlqbrForm(datos);
  }
}
