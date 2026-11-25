import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { HttpClient } from '@angular/common/http';

import { AuthenticationService } from '../authentication/authentication.service';
import { DataService } from '../data/data.service';
import { StorageService } from '../storage/storage.service';

import { Medication } from 'src/app/redcap_interfaces/medication';
import { MedicationForm } from 'src/app/interfaces/medication-form';

@Injectable({
  providedIn: 'root'
})
export class MedicationService {

  id: number;
  num_med: number;

  constructor(
    private dataSrvc: DataService,
    private authSrvc: AuthenticationService,
    private http: HttpClient,
    private storage: StorageService
  ) {
    
    this.getStorage().then(data => {
      this.authSrvc.getNumMed(this.id).subscribe(data2 => {
        if (data2[0].num_med == ""){
          this.num_med = 0;
        } else {
          this.num_med = +(data2[0].num_med);
        }
      })
    })

    console.log('>> MedicationService')
  }

  async getStorage(){
    const data = await this.storage.getString('record_id');
    this.id = +data;
  }

  getMedicationList(): Observable<any> {
    return this.http.get('../../../assets/data/medication.json');
  }

  // Export de las entradas de medicamentos
  getMedicine(id: number): Observable<Medication[]>{
   
    var record: number = id;
    var forms: string = "medicamentos";
    var fields: string[] = null

    return this.dataSrvc.export(record, forms, fields);

  }
  
  // Import del cuestionario de medicación
  async postMedForm(fecha_med: any, medication_form: MedicationForm[]): Promise<void>{
    
    var data: Medication[] = [];

    const elem: Medication = {
      record_id: this.id,
      redcap_repeat_instrument: "medicamentos",
      redcap_repeat_instance: this.num_med+1,
      medicamentos_complete: 2
    };
    
    data.push(elem);

    data[0].fecha_med = fecha_med;

    for (let i = 0; i < medication_form.length; i++) {
      var key = medication_form[i].redcap_value;
      var value = medication_form[i].units;
      
      if(key == 'unidades_otro'){
        data[0].unidades_otro = medication_form[i].units
        data[0].nombre_otro = medication_form[i].name
      } else if(data[0][key] != null){
        data[0][key] += value;
      } else {
        data[0][key] = value;
      }
    }
    console.log('[MEDICATION] Datos a enviar a REDCap:', data);

    // CAMBIO 9: esperar a REDCap antes de dar el envío por bueno
    const res: any = await this.dataSrvc.import(data).toPromise();
    if (res && res.error) {
      throw new Error(res.error);
    }

    this.num_med++;

    // El cuestionario ya está guardado: si falla el contador no se avisa de error.
    var data_med = [
      {
        record_id: this.id,
        num_med: this.num_med
      }
    ];
    try {
      await this.dataSrvc.import(data_med).toPromise();
    } catch (err) {
      console.error('No se pudo actualizar el contador num_med:', err);
    }
  }

}
