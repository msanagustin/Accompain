import { Injectable } from '@angular/core';

import { AuthenticationService } from '../authentication/authentication.service';
import { DataService } from '../data/data.service';
import { StorageService } from '../storage/storage.service';

import { Estetica } from 'src/app/redcap_interfaces/estetica';
import { Observable } from 'rxjs';
import { HttpClient } from '@angular/common/http';

@Injectable({
  providedIn: 'root'
})
export class EsteticaService {
  
  id: number;
  num_estetica: number;

  constructor(
    private dataSrvc: DataService,
    private authSrvc: AuthenticationService,
    private http: HttpClient,
    private storage: StorageService
  ) {

    this.getStorage().then(data => {
      this.authSrvc.getNumEstetica(this.id).subscribe(data2 => {
        if (data2[0].num_estetica == ""){
          this.num_estetica = 0;
        } else {
          this.num_estetica = +(data2[0].num_estetica);
        }
      })
    })
  }

  async getStorage(){
    const data = await this.storage.getString('record_id');
    this.id = +data;
  }

  getEsteticaQuestions(): Observable<any> {
    return this.http.get('../../../assets/data/estetica.json');
  }

  // Import del cuestionario qlq
  async postEsteticaForm(estetica_form: Estetica): Promise<void> {
    
    var data: Estetica[] = [];

    var elem: Estetica = {
      record_id: this.id,
      redcap_repeat_instrument: "valoracion_estetica",
      redcap_repeat_instance: this.num_estetica+1,
      valoracion_estetica_complete: 2
    };
    
    data.push(elem);
    for (var key in estetica_form) {
      data[0][key] = estetica_form[key];
    }

    // CAMBIO 9: esperar a REDCap antes de dar el envío por bueno
    const res: any = await this.dataSrvc.import(data).toPromise();
    if (res && res.error) {
      throw new Error(res.error);
    }

    this.num_estetica++;

    // El cuestionario ya está guardado: si falla el contador no se avisa de error.
    var data_estetica = [
      {
        record_id: this.id,
        num_estetica: this.num_estetica
      }
    ];
    try {
      await this.dataSrvc.import(data_estetica).toPromise();
    } catch (err) {
      console.error('No se pudo actualizar el contador num_estetica:', err);
    }
  }


}