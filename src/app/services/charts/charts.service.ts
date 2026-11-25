import { Injectable } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';

import { BODYEXPORT_REPORT } from 'src/app/shared/body-export-report';
import { environment } from 'src/environments/environment';

@Injectable({
  providedIn: 'root'
})
export class ChartService {

  // url = 'https://forms.gbt.tfo.upm.es';
  url = environment.redcapUrl;

  body_export: any;
  httpOptions = {
    // headers: new HttpHeaders({
    //   'content-Type': 'application/x-www-form-urlencoded'
    // })
    headers: new HttpHeaders()
  };

  constructor(private http: HttpClient) {
    this.body_export = BODYEXPORT_REPORT;
    console.log('>> ChartService')
  }


//Método para obtener los datos de REDCap
async getData(id: number){
  return await new Promise<any>((resolve) =>{
      this.exportChart(id).subscribe((data) => {
      resolve(data);
    });
  });
}


// ===============================================================================================
// EXPORT DATA DE REDCAP A LA APLICACIÓN
// ===============================================================================================
// exportChart(id: number){

//   this.body_export.append('report_id', JSON.stringify(id)); //El número representa un Report determinado

//   const res = this.http.post<any>(this.url, this.body_export.toString(), this.httpOptions);

//   return res;
// }
exportChart(id: number) {
  const body = new URLSearchParams();

  body.append('token', environment.redcapToken);
  body.append('content', 'report');
  body.append('format', 'json');
  body.append('report_id', id.toString());

  return this.http.post<any>(
    this.url,
    body.toString(),
    {
      headers: new HttpHeaders({
        'Content-Type': 'application/x-www-form-urlencoded'
      })
    }
  );
}

}
