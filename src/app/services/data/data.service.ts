import { HttpClient, HttpHeaders } from '@angular/common/http';
import {Injectable} from '@angular/core';
import { Observable, of } from 'rxjs';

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

  }
  

  // ===============================================================================================
  // EXPORT DATA DE REDCAP A LA APLICACIÓN
  // ===============================================================================================
  export(record: number, forms: string, fields: string[]): Observable<any> {
    // CAMBIO 21: sin paciente no se pregunta nada; y set() en vez de append() para no arrastrar peticiones anteriores
    if (!record) {
      return of([] as any);
    }
    this.body_export.set("records", JSON.stringify(record));
    this.body_export.set("forms", forms);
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

  // CAMBIO 22: lee solo unos campos de un paciente, con el instrumento y el número de cada repetición
  exportCampos(record: number, campos: string[]): Observable<any[]> {
    if (!record) {
      return of([]);
    }
    const body = new URLSearchParams(this.body_export.toString());
    body.delete('forms');
    body.set('records', String(record));
    body.set('fields', ['record_id', ...campos].join(','));
    return this.http.post<any[]>(this.url, body.toString(), this.httpOptions);
  }

  // ===============================================================================================
  // IMPORT DATA DE LA APLICACIÓN A REDCAP
  // ===============================================================================================
  import(data){
    // CAMBIO 21: set() en vez de append(): antes cada envío volvía a mandar todos los anteriores
    this.body_import.set('data', JSON.stringify(data));
    var res = this.http.post<any>(this.url, this.body_import.toString(), this.httpOptions);
    return res;
  }

}