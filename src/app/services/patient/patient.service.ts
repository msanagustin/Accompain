import { Treatment } from '../../redcap_interfaces/treatment';
import { DataService } from '../data/data.service';
import { Injectable } from '@angular/core';
import { Patient } from 'src/app/redcap_interfaces/patient';
import { Observable } from 'rxjs';
import { BodyForm } from 'src/app/interfaces/body-form';
import { BodyOptions } from 'src/app/interfaces/body-options';
import { QuestControl } from 'src/app/interfaces/quest-control';


import { tap } from 'rxjs/operators';
  
@Injectable({
  providedIn: 'root'
})
export class PatientService {

  public treatment: Treatment;
  public treated_parts: BodyForm[];
  public pain_parts: BodyForm[];
  
  parts: BodyOptions[];
  
  constructor(
    private dataSrvc: DataService
  ) {
    this.treatment = {};
    this.treated_parts = [];
    console.log('>> PatientService')
  }

  getPatient(id: number): Observable<Patient> {
    
    var record: number = id;
    var forms: string = "paciente";
    var fields: string[] = null;

    return this.dataSrvc.export(record, forms, fields);
  }

  getTreatment(id: number): Observable<Treatment> {
    
    var record: number = id;
    var forms: string = "tratamiento";
    var fields: string[] = ['tratamiento', 'fecha_tratamiento'];

    return this.dataSrvc.export(record, forms, fields);
  }

  getTreatedParts(id: number): Observable<Treatment>{
    
    var record: number = id;
    var forms: string = "tratamiento";
    var fields: string[] = null;

    return this.dataSrvc.export(record, forms, fields);
  }

  getControlQuest(id: number): Observable<QuestControl[]>{
    
    var record: number = id;
    var forms: string = "control_cuestionarios";
    var fields: string[] = null;

    return this.dataSrvc.export(record, forms, fields);
  }
  getTipoPrimario(id: number): Observable<Patient[]> {
    const record: number = id;
    const forms: string = 'tipo_primario';
    const fields: string[] = ['tipo_primario']; // Especifica los campos que quieres

    return this.dataSrvc.export(record, forms, fields).pipe(
      tap((response) => {
        console.log("Respuesta completa de getPatient:", response);
  })
 );
}
}
