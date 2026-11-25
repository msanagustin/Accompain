import { Injectable } from '@angular/core';

import { AuthenticationService } from '../authentication/authentication.service';
import { DataService } from '../data/data.service';
import { StorageService } from '../storage/storage.service';

import { Feedback } from 'src/app/redcap_interfaces/feedback';
import { PatientService } from '../patient/patient.service';
import { QuestControl } from 'src/app/interfaces/quest-control';
import { Observable } from 'rxjs';
import { HttpClient } from '@angular/common/http';


@Injectable({
  providedIn: 'root'
})
export class FeedbackService {

  id: number;
  feedback_status: string;

  constructor(
    private dataSrvc: DataService,
    private authSrvc: AuthenticationService,
    private http: HttpClient,
    private patientSrvc: PatientService,  
    private storage: StorageService
  ) { 
    this.getStorage();
  }

  async getStorage(){
    const data = await this.storage.getString('record_id');
    this.id = +data;
  }

  getFeedbackQuestions(): Observable<any> {
    return this.http.get('../../../assets/data/feedback.json');
  }

  //Función para ver si el cuestionario está habilitado o no
  // getFeedbackStatus(): string {
  //   this.patientSrvc.getControlQuest(this.id).subscribe(data => {
  //     if (data.length != 0){
  //       console.log("data", data);
  //       this.feedback_status = data[0].feedback;
  //     }
  //   });
  //   return this.feedback_status;
  // }

  // Import del cuestionario BPI
  async postFeedbackForm(feedback_form: Feedback): Promise<void> {
        
    var data: Feedback[] = [];

    var elem: Feedback = {
      record_id: this.id,
      cuestionario_de_usabilidad_complete: 2
    };
    
    data.push(elem);
    for (var key in feedback_form) {
      data[0][key] = feedback_form[key];
    }

    // Desactivar el cuestionario de usabilidad
    data[0]['control_feedback'] = '0'

    // CAMBIO 9: esperar a REDCap antes de dar el envío por bueno
    const res: any = await this.dataSrvc.import(data).toPromise();
    if (res && res.error) {
      throw new Error(res.error);
    }
  }

}
