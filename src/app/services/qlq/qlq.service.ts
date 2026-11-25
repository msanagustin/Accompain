import { Injectable } from '@angular/core';

import { AuthenticationService } from '../authentication/authentication.service';
import { DataService } from '../data/data.service';
import { StorageService } from '../storage/storage.service';

import { Qlq } from 'src/app/redcap_interfaces/qlq';
import { Observable } from 'rxjs';
import { HttpClient } from '@angular/common/http';

@Injectable({
  providedIn: 'root'
})
export class QlqService {
  
  id: number;
  num_qlq: number;

  constructor(
    private dataSrvc: DataService,
    private authSrvc: AuthenticationService,
    private http: HttpClient,
    private storage: StorageService
  ) {

    this.getStorage().then(data => {
      this.authSrvc.getNumQlq(this.id).subscribe(data2 => {
        if (data2[0].num_qlq == ""){
          this.num_qlq = 0;
        } else {
          this.num_qlq = +(data2[0].num_qlq);
        }
      })
    })
  }

  async getStorage(){
    const data = await this.storage.getString('record_id');
    this.id = +data;
  }

  getQlqQuestions(): Observable<any> {
    return this.http.get('../../../assets/data/qlq.json');
  }

  // Import del cuestionario qlq
  async postQlqForm(qlq_form: Qlq): Promise<void> {
    
    var data: Qlq[] = [];

    var elem: Qlq = {
      record_id: this.id,
      redcap_repeat_instrument: "qlq_c30",
      redcap_repeat_instance: this.num_qlq+1,
      qlq_c30_complete: 2
    };
    
    data.push(elem);
    for (var key in qlq_form) {
      data[0][key] = qlq_form[key];
    }

    // CAMBIO 9: esperar a REDCap antes de dar el envío por bueno
    const res: any = await this.dataSrvc.import(data).toPromise();
    if (res && res.error) {
      throw new Error(res.error);
    }

    this.num_qlq++;

    // El cuestionario ya está guardado: si falla el contador no se avisa de error.
    var data_qlq = [
      {
        record_id: this.id,
        num_qlq: this.num_qlq
      }
    ];
    try {
      await this.dataSrvc.import(data_qlq).toPromise();
    } catch (err) {
      console.error('No se pudo actualizar el contador num_qlq:', err);
    }
  }


}
