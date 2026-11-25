import { StorageService } from './../storage/storage.service';
import { DataService } from './../data/data.service';
import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';

@Injectable({
  providedIn: 'root'
})
export class AuthenticationService {

  constructor(
    private dataSrvc: DataService
  ) {
    console.log('>> AuthenticationService')
  }

  getUser(id: number): Observable<any>{
    var record: number = id;
    var forms: string = 'autentificacion';
    var fields: string[] = ['contrasena'];

    return this.dataSrvc.export(record, forms, fields);
  }

  getNumEva(id: number): Observable<any> {
    var record: number = id;
    var forms: string = 'autentificacion';
    var fields: string[] = ['num_eva'];

    return this.dataSrvc.export(record, forms, fields);
  }

  getNumMed(id: number): Observable<any> {
    var record: number = id;
    var forms: string = 'autentificacion';
    var fields: string[] = ['num_med'];

    return this.dataSrvc.export(record, forms, fields);
  }

  getNumBpi(id: number): Observable<any> {
    var record: number = id;
    var forms: string = 'autentificacion';
    var fields: string[] = ['num_bpi'];

    return this.dataSrvc.export(record, forms, fields);
  }

  getNumQlq(id: number): Observable<any> {
    var record: number = id;
    var forms: string = 'autentificacion';
    var fields: string[] = ['num_qlq'];

    return this.dataSrvc.export(record, forms, fields);
  }

  getNumQLQbr(id: number): Observable<any> {
    var record: number = id;
    var forms: string = 'autentificacion';
    var fields: string[] = ['num_qlqbr'];

    return this.dataSrvc.export(record, forms, fields);
  }

  getNumSymptoms(id: number): Observable<any> {
    var record: number = id;
    var forms: string = 'autentificacion';
    var fields: string[] = ['num_sintomas'];

    return this.dataSrvc.export(record, forms, fields);
  }

  getNumSymptomsmama(id: number): Observable<any> {
    var record: number = id;
    var forms: string = 'autentificacion';
    var fields: string[] = ['num_sintomasmama'];

    return this.dataSrvc.export(record, forms, fields);
  }
  getNumEstetica(id: number): Observable<any> {
    var record: number = id;
    var forms: string = 'autentificacion';
    var fields: string[] = ['num_estetica'];

    return this.dataSrvc.export(record, forms, fields);
  }
  
  getNumMC(id: number): Observable<any> {
    var record: number = id;
    var forms: string = 'autentificacion';
    var fields: string[] = ['num_mc'];

    return this.dataSrvc.export(record, forms, fields);
  }

  getNumRegister(id: number): Observable<any> {
    var record: number = id;
    var forms: string = 'autentificacion';
    var fields: string[] = ['num_registros'];

    return this.dataSrvc.export(record, forms, fields);
  }
}
