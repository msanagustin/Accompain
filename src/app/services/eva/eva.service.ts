import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';

import { AuthenticationService } from '../authentication/authentication.service';
import { DataService } from '../data/data.service';
import { StorageService } from '../storage/storage.service';

import { Eva } from 'src/app/redcap_interfaces/eva';

@Injectable({
  providedIn: 'root'
})
export class EvaService {

  id: number;
  num_eva: number;

  constructor(
    private dataSrvc: DataService,
    private authSrvc: AuthenticationService,
    private storage: StorageService
  ) {
    this.getStorage().then(data => {
      this.authSrvc.getNumMed(this.id).subscribe(data2 => {
        if (data2[0].num_eva == ""){
          this.num_eva = 0;
        } else {
          this.num_eva = +(data2[0].num_eva);
        }
      })
    })
    console.log('>> EvaService')
  }

  async getStorage(){
    const data = await this.storage.getString('record_id');
    this.id = +data;
  }

  // Export de las entradas de eva
  getEva(id: number): Observable<Eva[]>{
   
    var record: number = id;
    var forms: string = "eva";
    var fields: string[] = null;

    return this.dataSrvc.export(record, forms, fields);

  }
  
  // Import de la entrada de eva
  async postEvaForm(eva_form: Eva): Promise<void>{

    var data: Eva[] = [];

    const elem: Eva = {
      record_id: this.id,
      redcap_repeat_instrument: "eva",
      redcap_repeat_instance: this.num_eva+1,
      eva_complete: 2
    };
    
    data.push(elem);
    data[0].fecha_eva = eva_form.fecha_eva;
    data[0].eva = eva_form.eva;
    
    // ===== CAMBIO 2 (inicio): esperar a REDCap antes de dar el envío por bueno =====
    // ANTES: this.dataSrvc.import(data).subscribe((res) => { ...contador... })
    //        (no esperaba la respuesta ni gestionaba errores)

    // 1) Se envía el EVA. Si falla, se lanza el error y NO se sigue.
    const res: any = await this.dataSrvc.import(data).toPromise();
    if (res && res.error) {
      throw new Error(res.error);
    }

    // 2) El EVA ya está guardado: se avanza el contador en memoria.
    this.num_eva++;

    // 3) Se actualiza el contador en REDCap. Si falla, el EVA ya está guardado,
    //    así que no se avisa de error a la paciente (solo se anota).
    var data_eva = [
      {
        record_id: this.id,
        num_eva: this.num_eva
      }
    ];
    try {
      await this.dataSrvc.import(data_eva).toPromise();
    } catch (err) {
      console.error('No se pudo actualizar el contador num_eva:', err);
    }
    // ===== CAMBIO 2 (fin) =====
  }
}
