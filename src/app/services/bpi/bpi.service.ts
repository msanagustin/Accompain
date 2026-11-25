import { Injectable } from '@angular/core';

import { AuthenticationService } from '../authentication/authentication.service';
import { DataService } from './../data/data.service';
import { StorageService } from './../storage/storage.service';

import { Bpi } from 'src/app/redcap_interfaces/bpi';
import { BodyForm } from 'src/app/interfaces/body-form';
import { Observable } from 'rxjs';
import { HttpClient } from '@angular/common/http';

@Injectable({
  providedIn: 'root'
})
export class BpiService {

  id: number;
  num_bpi: number;

  constructor(
    private dataSrvc: DataService,
    private authSrvc: AuthenticationService,
    private http: HttpClient,
    private storage: StorageService
  ) {
    
    this.getStorage().then(data => {
      this.authSrvc.getNumBpi(this.id).subscribe(data2 => {
        if (data2[0].num_bpi == ""){
          this.num_bpi = 0;
        } else {
          this.num_bpi = +(data2[0].num_bpi);
        }
      })
    })

    console.log('>> BpiService')
  }

  async getStorage(){
    const data = await this.storage.getString('record_id');
    this.id = +data;
  }

  getBpiQuestions(): Observable<any> {
    return this.http.get('../../../assets/data/bpi.json');
  }
  
  // Import del cuestionario BPI
  async postBpiForm(bpi_form: Bpi, body_form: BodyForm[]): Promise<void> {
    
    var data: Bpi[] = [];

    var elem: Bpi = {
      record_id: this.id,
      redcap_repeat_instrument: "brief_pain_inventory_bpi",
      redcap_repeat_instance: this.num_bpi+1,
      brief_pain_inventory_bpi_complete: 2
    };
    
    data.push(elem);
    
    // Bpi Form
    for (var key in bpi_form) {
      data[0][key] = bpi_form[key];
    }

    var key = "regiones_bpi";
    var value = '';
    for (let i = 0; i < body_form.length; i++){
      value = value + (body_form[i].redcap_value) + ',';

      var key2 = body_form[i].redcap_value;
      var value2 = body_form[i].pain;
      data[0][key2] = value2;
    }
    value = value.slice(0, -1);
    data[0][key] = value;

    // CAMBIO 9: esperar a REDCap antes de dar el envío por bueno
    const res: any = await this.dataSrvc.import(data).toPromise();
    if (res && res.error) {
      throw new Error(res.error);
    }

    this.num_bpi++;

    // El cuestionario ya está guardado: si falla el contador no se avisa de error.
    var data_bpi = [
      {
        record_id: this.id,
        num_bpi: this.num_bpi
      }
    ];
    try {
      await this.dataSrvc.import(data_bpi).toPromise();
    } catch (err) {
      console.error('No se pudo actualizar el contador num_bpi:', err);
    }

  }
}
