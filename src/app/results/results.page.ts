import { Component, ElementRef, OnInit, ViewChild } from '@angular/core';

import * as moment from 'moment';

import { EvaService } from '../services/eva/eva.service';
import { AuthenticationService } from '../services/authentication/authentication.service';
import { PatientService } from '../services/patient/patient.service';
import { GrupoCancerService } from '../services/grupo-cancer/grupo-cancer.service';
import { Chart, registerables} from 'chart.js';
import { StorageService } from '../services/storage/storage.service';

Chart.register(...registerables);

@Component({
  selector: 'app-tab1',
  templateUrl: 'results.page.html',
  styleUrls: ['results.page.scss']
})
export class ResultsPage implements OnInit{

  @ViewChild('barCanvas') private barCanvas: ElementRef;
  @ViewChild('lineCanvas') private lineCanvas: ElementRef;



  
  id: number;

  barChart: any;
  lineChart: any;

  xEVA: string[] = [];
  yEVA: number[] = [];

  yQuest: number[] = [];
  noData = false;
  errorDatos = false;   // CAMBIO 21

  constructor(
    private evaSrvc: EvaService,
    private authSrvc: AuthenticationService,
    private patientSrvc: PatientService,
    private grupoSrvc: GrupoCancerService,
    private storage: StorageService
    ) { 
      
    }

  ngOnInit() {}

  ionViewWillEnter() {
    this.actualizar(null);
  }

  async getStorage(): Promise<number> {
    const data = await this.storage.getString('record_id');
    this.id = +data; // asegura que sea un número
    return this.id;
  }

  async actualizar(event) {
    await this.getStorage();
    await Promise.all([this.patientEva(), this.patientNumQuest()]);
    if (event) {
      event.target.complete();
    }
  }

  // CAMBIO 21: se leen solo los EVA de ESTE paciente (antes se pedía un informe de REDCap con todos,
  // y ese informe no existe en el proyecto). Se muestran los últimos 30 días, el máximo de cada día.
  async patientEva() {
    try {
      const filas: any[] = await this.evaSrvc.getEva(this.id).toPromise();
      const desde = moment().startOf('day').subtract(30, 'days');
      const porDia: { [dia: string]: number } = {};
      (filas || []).forEach(v => {
        const dia = moment(v.fecha_eva, 'YYYY-MM-DD', true);
        if (v.eva === '' || v.eva === undefined || !dia.isValid() || dia.isBefore(desde) || dia.isAfter(moment())) {
          return;
        }
        const clave = dia.format('YYYY-MM-DD');
        porDia[clave] = Math.max(porDia[clave] === undefined ? 0 : porDia[clave], +v.eva);
      });
      const dias = Object.keys(porDia).sort();
      this.xEVA = dias.map(x => moment(x, 'YYYY-MM-DD').format('DD/MM'));
      this.yEVA = dias.map(x => porDia[x]);
      this.noData = dias.length === 0;
      this.errorDatos = false;
      this.lineChartMethod();
    } catch (err) {
      console.error('No se pudieron cargar los EVA:', err);
      this.errorDatos = true;
    }
  }

  lineChartMethod() {
    if (this.lineChart) {
      this.lineChart.destroy();
    }
    this.lineChart = new Chart(this.lineCanvas.nativeElement, {
      type: 'line',
      data: {
        labels: this.xEVA,
        datasets: [
          {
            label: 'Dolor (0 a 10)',
            data: this.yEVA,
            borderColor: 'rgba(75,192,192,1)',
            backgroundColor: 'rgba(75,192,192,0.4)',
            pointStyle: 'circle',
            pointRadius: 10,
            pointHoverRadius: 15
          },
        ]
      },
      options: {
        responsive: true,
        scales: {
          y: {
            min: 0,
            max: 10,
          }
        }
      }
    });
  }
  async patientNumQuest() {
    try {
      const ficha: any[] = await this.authSrvc.getUser(this.id).toPromise();
      const paciente: any = await this.patientSrvc.getPatient(this.id).toPromise();
      const c = (ficha && ficha[0]) || {};
      const mama = this.grupoSrvc.grupoDe(paciente && paciente[0] && paciente[0].tipo_primario) === 'mama';
      this.yQuest = [+(c.num_eva || 0), +(c.num_med || 0), +((mama ? c.num_sintomasmama : c.num_sintomas) || 0)];
      this.barChartMethod();
    } catch (err) {
      console.error('No se pudieron cargar los cuestionarios respondidos:', err);
      this.errorDatos = true;
    }
  }

  barChartMethod() {
    if (this.barChart) {
      this.barChart.destroy();
    }
  this.barChart = new Chart(this.barCanvas.nativeElement, {
    type: 'bar',
    data: {
      labels: ['Dolor', 'Medicación', 'Síntomas'],
      datasets: [{
        label: 'Veces',
        data: this.yQuest,
        backgroundColor: [
          'rgba(255, 99, 132, 0.2)',
          'rgba(54, 162, 235, 0.2)',
          'rgba(153, 102, 255, 0.2)',
        ],
        borderColor: [
          'rgba(255,99,132,1)',
          'rgba(54, 162, 235, 1)',
          'rgba(153, 102, 255, 1)',
        ],
        borderWidth: 1
      }]
    },
    options: {
      responsive: true,
      scales: {
        y: {
          ticks: {
            stepSize: 1,
            precision: 0
          }
        }
      }
    }
  });
  }
}

