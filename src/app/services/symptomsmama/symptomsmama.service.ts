import { Injectable } from '@angular/core';

import { AuthenticationService } from '../authentication/authentication.service';
import { DataService } from '../data/data.service';
import { StorageService } from '../storage/storage.service';

import { Symptomsmama } from 'src/app/redcap_interfaces/symptomsmama';
import { Observable } from 'rxjs';
import { HttpClient } from '@angular/common/http';

import { map } from 'rxjs/operators';

@Injectable({
  providedIn: 'root'
})
export class SymptomsmamaService {

  id: number;
  num_sintomasmama: number;
  private symptomsmamaUrl = '../../../assets/data/symptomsmama.json';

  constructor(
    private dataSrvc: DataService,
    private authSrvc: AuthenticationService,
    private http: HttpClient,
    private storage: StorageService
  ) {
    this.getStorage().then(data => { 
      this.authSrvc.getNumSymptomsmama(this.id).subscribe(data2 => {
        if (data2[0].num_sintomasmama == ""){
          this.num_sintomasmama = 0;
        } else {
          this.num_sintomasmama = +(data2[0].num_sintomasmama);
        }
      })
    })
  }

  // getSymptomsmamaQuestionsByCategory(category: string) {
  //   return this.http.get(this.symptomsmamaUrl).pipe(
  //     map(data => Object.values(data).filter(symptommama => symptommama.category === category))
  //   );
  // }

  async getStorage(){
    const data = await this.storage.getString('record_id');
    this.id = +data;
  }

  getSymptomsmamaQuestions(): Observable<any> {
    return this.http.get('../../../assets/data/symptomsmama.json');
  }

  // Import del cuestionario de síntomas
  async postSymptomsmamaForm(symptomsmama_form: Symptomsmama): Promise<void> {

    var data: Symptomsmama[] = [];

    var elem: Symptomsmama = {
      record_id: this.id,
      redcap_repeat_instrument: "sintomas_mama",
      redcap_repeat_instance: this.num_sintomasmama+1,
      sintomas_mama_complete: 2
    };
    
    data.push(elem);

    // for (var key in symptomsmama_form) {
    //   data[0][key] = symptomsmama_form[key];
    // }
    for (var key in symptomsmama_form) {
      const value = symptomsmama_form[key];
    
      // Si el valor es numérico (o string de número), lo convierto a número
      if (value !== null && value !== '' && !isNaN(value)) {
        data[0][key] = +value;
      } else {
        data[0][key] = value;
      }
    }
    

    for (var key in symptomsmama_form) {

      if (key.includes('frec_')) {
        const root = key.slice(5);
        const symptommama = root+'_sintoma'
        if (symptomsmama_form[symptommama] == 0) {
          data[0][key] = '';
        }
      } else if (key.includes('intensidad_')) {
        const root = key.slice(11);
        const symptommama = root+'_sintomamama'
        if (symptomsmama_form[symptommama] == 0) {
          data[0][key] = '';
        }
      } else if (key.includes('consecuencia_')){
        const root = key.slice(13);
        const symptommama = root+'_sintomamama'
        if (symptomsmama_form[symptommama] == 0) {
          data[0][key] = '';
        } 
      }
    }
    console.log('[SYMPTOMSMAMA] Datos que se van a importar a REDCap:', data);


    // CAMBIO 9: esperar a REDCap antes de dar el envío por bueno
    const res: any = await this.dataSrvc.import(data).toPromise();
    console.log('[SYMPTOMSMAMA] Respuesta de import del cuestionario:', res);
    if (res && res.error) {
      throw new Error(res.error);
    }

    this.num_sintomasmama++;

    // El cuestionario ya está guardado: si falla el contador no se avisa de error.
    var data_sintomasmama = [
      {
        record_id: this.id,
        num_sintomasmama: this.num_sintomasmama
      }
    ];
    try {
      await this.dataSrvc.import(data_sintomasmama).toPromise();
    } catch (err) {
      console.error('No se pudo actualizar el contador num_sintomasmama:', err);
    }
  }

}
