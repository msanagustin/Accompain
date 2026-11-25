// import { Injectable } from '@angular/core';

// import { AuthenticationService } from '../authentication/authentication.service';
// import { DataService } from '../data/data.service';
// import { StorageService } from '../storage/storage.service';

// import { Qlqbr } from 'src/app/redcap_interfaces/qlqbr';
// import { Observable } from 'rxjs';
// import { HttpClient } from '@angular/common/http';

// @Injectable({
//   providedIn: 'root'
// })
// export class QlqbrService {
  
//   id: number;
//   num_qlqbr: number;

//   constructor(
//     private dataSrvc: DataService,
//     private authSrvc: AuthenticationService,
//     private http: HttpClient,
//     private storage: StorageService
//   ) {

//     this.getStorage().then(data => {
//       this.authSrvc.getNumQLQbr(this.id).subscribe(data2 => {
//         if (data2[0].num_qlqbr == ""){
//           this.num_qlqbr = 0;
//         } else {
//           this.num_qlqbr = +(data2[0].num_qlqbr);
//         }
//       })
//     })
//   }

//   async getStorage() {
//     const data = await this.storage.getString('record_id');
//     if (!data) {
//       console.error("No se pudo recuperar el ID del almacenamiento.");
//       return;
//     }
//     this.id = +data;
//     console.log("ID cargado desde almacenamiento:", this.id);
//   }
//   // async getStorage(){
//   //   const data = await this.storage.getString('record_id');
//   //   this.id = +data;
//   // }

//   getQlqbrQuestions(): Observable<any> {
//     return this.http.get('../../../assets/data/qlqbr.json');
//   }

//   // Import del cuestionario qlqbr
//   async postQlqbrForm(qlqbr_form: Qlqbr): Promise<void> {
    
//     var data: Qlqbr[] = [];

//     var elem: Qlqbr = {
//       record_id: this.id,
//       redcap_repeat_instrument: "qlqbr23", //he añadido el 23 ahora 
//       redcap_repeat_instance: this.num_qlqbr+1,
//       qlqbr_complete: 2
//     };
    
//     data.push(elem);
//     for (var key in qlqbr_form) {
//       data[0][key] = qlqbr_form[key];
//     }

//     this.dataSrvc.import(data).subscribe((res) => {
      
//       var data_qlqbr = [
//         {
//           record_id: this.id,
//           num_qlqbr: this.num_qlqbr+1
//         }
//       ];

//       this.num_qlqbr++;
  
//       this.dataSrvc.import(data_qlqbr).subscribe((res) => {
//       })
//     })
//   }


// }
import { Injectable } from '@angular/core';

import { AuthenticationService } from '../authentication/authentication.service';
import { DataService } from '../data/data.service';
import { StorageService } from '../storage/storage.service';

import { Qlqbr } from 'src/app/redcap_interfaces/qlqbr';
import { Observable } from 'rxjs';
import { HttpClient } from '@angular/common/http';

@Injectable({
  providedIn: 'root'
})
export class QlqbrService {
  
  id: number;
  num_qlqbr: number;

  constructor(
    private dataSrvc: DataService,
    private authSrvc: AuthenticationService,
    private http: HttpClient,
    private storage: StorageService
  ) {

    this.getStorage().then(data => {
      this.authSrvc.getNumQLQbr(this.id).subscribe(data2 => {
        if (data2[0].num_qlqbr == ""){
          this.num_qlqbr = 0;
        } else {
          this.num_qlqbr = +(data2[0].num_qlqbr);
        }
      })
    })
  }

  async getStorage(){
    const data = await this.storage.getString('record_id');
    this.id = +data;
  }

  getQlqbrQuestions(): Observable<any> {
    return this.http.get('../../../assets/data/qlqbr.json');
  }

  // Import del cuestionario qlq
  // async postQlqbrForm(qlqbr_form: Qlqbr): Promise<void> {
    
  //   var data: Qlqbr[] = [];

  //   var elem: Qlqbr = {
  //     record_id: this.id,
  //     redcap_repeat_instrument: "qlqbr23",
  //     redcap_repeat_instance: this.num_qlqbr+1,
  //     qlqbr23_complete: 2
  //   };
    
  //   data.push(elem);
  //   for (var key in qlqbr_form) {
  //     data[0][key] = qlqbr_form[key];
  //   }
  //   console.log('[DEBUG QLQBR] Datos que se van a enviar a RedCap:', JSON.stringify(data, null, 2));


  //   this.dataSrvc.import(data).subscribe((res) => {
      
  //     var data_qlqbr = [
  //       {
  //         record_id: this.id,
  //         num_qlqbr: this.num_qlqbr+1
  //       }
  //     ];

  //     this.num_qlqbr++;
  
  //     this.dataSrvc.import(data_qlqbr).subscribe((res) => {
  //     })
  //   })
  // }


  
// Import del cuestionario qlq
  async postQlqbrForm(qlqbr_form: Qlqbr): Promise<void> {
    
    var data: Qlqbr[] = [];

    var elem: Qlqbr = {
      record_id: this.id,
      redcap_repeat_instrument: "qlqbr23",
      redcap_repeat_instance: this.num_qlqbr+1,
      qlqbr23_complete: 2
    };
    
    data.push(elem);
    for (var key in qlqbr_form) {
      data[0][key] = qlqbr_form[key];
    }

    // ===== CAMBIO 2 (inicio): esperar a REDCap antes de dar el envío por bueno =====
    // ANTES: this.dataSrvc.import(data).subscribe((res) => { ...contador... })
    //        (no esperaba la respuesta ni gestionaba errores)

    // 1) Se envía el cuestionario. Si falla, se lanza el error y NO se sigue.
    const res: any = await this.dataSrvc.import(data).toPromise();
    if (res && res.error) {
      throw new Error(res.error);
    }

    // 2) El cuestionario ya está guardado: se avanza el contador en memoria.
    this.num_qlqbr++;

    // 3) Se actualiza el contador en REDCap. Si falla, el cuestionario ya está
    //    guardado, así que no se avisa de error a la paciente (solo se anota).
    var data_qlqbr = [
      {
        record_id: this.id,
        num_qlqbr: this.num_qlqbr
      }
    ];
    try {
      await this.dataSrvc.import(data_qlqbr).toPromise();
    } catch (err) {
      console.error('No se pudo actualizar el contador num_qlqbr:', err);
    }
    // ===== CAMBIO 2 (fin) =====
  }

}

