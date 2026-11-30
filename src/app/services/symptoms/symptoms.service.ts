import { Injectable } from '@angular/core';

import { AuthenticationService } from '../authentication/authentication.service';
import { DataService } from '../data/data.service';
import { StorageService } from '../storage/storage.service';

import { Symptoms } from 'src/app/redcap_interfaces/symptoms';
import { Observable } from 'rxjs';
import { HttpClient } from '@angular/common/http';


@Injectable({
  providedIn: 'root'
})
export class SymptomsService {

  id: number;
  num_symptoms: number;
  // CAMBIO 21: lista corta, la que existe en REDCap (sintomas_ctcae). La larga por categorías sigue en
  // symptoms.json, pero 130 de sus 150 campos no están en REDCap y el envío se rechazaba entero.
  private symptomsUrl = '../../../assets/data/symptoms-ctcae.json';

  constructor(
    private dataSrvc: DataService,
    private authSrvc: AuthenticationService,
    private http: HttpClient,
    private storage: StorageService
  ) {
    this.getStorage().then(data => { 
      this.authSrvc.getNumSymptoms(this.id).subscribe(data2 => {
        if (data2[0].num_sintomas == ""){
          this.num_symptoms = 0;
        } else {
          this.num_symptoms = +(data2[0].num_sintomas);
        }
      })
    })
  }

  async getStorage(){
    const data = await this.storage.getString('record_id');
    this.id = +data;
  }

  getSymptomsQuestions(): Observable<any> {
    return this.http.get(this.symptomsUrl);
  }

  // Import del cuestionario de síntomas
  async postSymptomsForm(symptoms_form: Symptoms): Promise<void> {

    var data: Symptoms[] = [];

    var elem: Symptoms = {
      record_id: this.id,
      redcap_repeat_instrument: "sintomas_ctcae",
      redcap_repeat_instance: this.num_symptoms+1,
      sintomas_ctcae_complete: 2
    };
    
    data.push(elem);

    for (var key in symptoms_form) {
      data[0][key] = symptoms_form[key];
    }

    // CAMBIO 9: esperar a REDCap antes de dar el envío por bueno
    const res: any = await this.dataSrvc.import(data).toPromise();
    if (res && res.error) {
      throw new Error(res.error);
    }

    this.num_symptoms++;

    // El cuestionario ya está guardado: si falla el contador no se avisa de error.
    var data_sintomas = [
      {
        record_id: this.id,
        num_sintomas: this.num_symptoms
      }
    ];
    try {
      await this.dataSrvc.import(data_sintomas).toPromise();
    } catch (err) {
      console.error('No se pudo actualizar el contador num_sintomas:', err);
    }
  }

}
