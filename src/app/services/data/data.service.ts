import { HttpClient, HttpHeaders } from '@angular/common/http';
import {Injectable} from '@angular/core';

import { BODYIMPORT } from 'src/app/shared/body-import';
import { BODYEXPORT } from './../../shared/body-export';
import { environment } from 'src/environments/environment';

@Injectable({
    providedIn: 'root'
})
export class DataService {

  url: string = environment.redcapUrl;
  body_export;
  body_import;
  httpOptions = {
    headers: new HttpHeaders({
      'Content-Type': 'application/x-www-form-urlencoded'
    })
  }

  constructor(
    private http: HttpClient
  ) {
    this.body_export = BODYEXPORT;
    this.body_import = BODYIMPORT;

    console.log('>> DataService')
  }
  

  // ===============================================================================================
  // EXPORT DATA DE REDCAP A LA APLICACIÓN
  // ===============================================================================================
  export(record: number, forms: string, fields: string[]){
    this.body_export.append("records", JSON.stringify(record));
    this.body_export.append("forms", forms);
    //this.body_export.append("fields", JSON.stringify(fields));
      
    var res = this.http.post<any>(this.url, this.body_export.toString(), this.httpOptions);
    return res;
  }
  
  // CAMBIO 12.1: exporta TODOS los registros de inicio de sesión de un paciente
  // (usa su propio body para no mezclar parámetros con export())
  exportAccesos(record: number){
    const body = new URLSearchParams(this.body_export.toString());
    body.delete('records');
    body.delete('forms');
    body.append('records', JSON.stringify(record));
    body.append('forms', 'seguimiento_inicio_de_sesin');
    return this.http.post<any>(this.url, body.toString(), this.httpOptions);
  }

  // ===============================================================================================
  // IMPORT DATA DE LA APLICACIÓN A REDCAP
  // ===============================================================================================
  import(data){
    this.body_import.append('data', JSON.stringify(data));
    var res = this.http.post<any>(this.url, this.body_import.toString(), this.httpOptions);
    return res;
  }

}