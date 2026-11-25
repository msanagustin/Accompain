import { Component, ElementRef, OnInit, ViewChild } from '@angular/core';

import * as moment from 'moment';

import { ChartService } from '../services/charts/charts.service';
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


MONTHS = ['Enero','Febrero','Marzo','Abril','Mayo','Junio','Julio','Agosto','Septiembre','Octubre','Noviembre','Diciembre'];

  
  id: number;

  barChart: any;
  lineChart: any;
  fecha: string;
  mes: string;

  xEVA: string[] = [];
  yEVA: number[] = [];
  xPRE: string[] = [];
  yPRE: number[] = [];

  yQuest: number[] = [];
  noData = false;

  constructor(
    private chartSrvc: ChartService,
    private storage: StorageService
    ) { 
      this.getStorage().then(data => {});
    }

  async ngOnInit() {
    await this.getStorage(); // asegura que this.id está listo
    this.fecha = moment().format('MM-YYYY');
    console.log('Fecha actual esperada (this.fecha):', this.fecha);

    this.mes = this.MONTHS[+(moment().format('M')) - 1];
  
    this.patientEva(null);
    this.patientNumQuest(null);
  }
  

  ionViewWillEnter() {
    this.patientEva(null);
    this.patientNumQuest(null);
  }


  async getStorage(): Promise<number> {
    const data = await this.storage.getString('record_id');
    this.id = +data; // asegura que sea un número
    return this.id;
  }
  


  //Método que elimina un mensaje (ASYNC/AWAIT)
  patientEva(event) {
    //Vaciamos las variables cada vez que se llama a la función
    this.xPRE = [];
    this.yPRE = [];

    this.chartSrvc.getData(202).then(datos => {
      console.log('Datos EVA:', datos);
      const results = datos.filter((place) =>
      place.record_id == this.id && place.eva !== '');

      for (const valor of results) {
        if (!valor.fecha_eva) continue;
      
        const fechaValida = moment(valor.fecha_eva, 'YYYY-MM-DD', true);
        if (!fechaValida.isValid()) continue;
      
        const mesDelValor = fechaValida.format('MM-YYYY');
        const dia = fechaValida.format('DD/MM');
      
        if (mesDelValor === this.fecha) {
          if (!this.xPRE.includes(dia)) {
            this.xPRE.push(dia);
            const index = this.xPRE.indexOf(dia);
            this.axeY(index, +valor.eva);
          } else {
            const index = this.xPRE.indexOf(dia);
            this.axeY(index, +valor.eva);
          }
        }
      }
      
      
      console.log('xPRE antes de merge:', this.xPRE);
      console.log('yPRE antes de merge:', this.yPRE);


      //Ordenamos el array cronológicamente
      let merge = this.xPRE.map((day,i) => {
        return {
          x: this.xPRE[i],
          y: this.yPRE[i]

        }
      })

      const dataSort = merge.sort(function(a, b) {
        return (a.x < b.x) ? -1 : (a.x > b.x) ? 1 : 0;
      });
      console.log('xEVA final:', this.xEVA);
      console.log('yEVA final:', this.yEVA);


      this.xEVA = [];
      this.yEVA = [];
      for (let n=0; n < dataSort.length; n++){
        this.xEVA.push(dataSort[n].x);
        this.yEVA.push(dataSort[n].y);
      }
      console.log('xEVA:', this.xEVA);
      console.log('yEVA:', this.yEVA);
      this.noData = this.xEVA.length === 0;

      if (this.xEVA.length === 0) {
        this.noData = true;
      } else {
        this.noData = false;
      }

      this.lineChartMethod();

      if (event)
        event.target.complete();
      }, error => {
      if (event)
        event.target.complete();
    });
  }

  axeY(index: number, valor: number){
    if ((this.yPRE.length-1) < index){
      this.yPRE.push(valor);
    } else {
      //Hace la media de los valores de un mismo día
      //this.yPRE[index] = ((this.yPRE[index]+valor)/2);
      //Se queda con el valor máximo de entre dos valores
      if (this.yPRE[index]<valor){
        this.yPRE[index] = valor;
      }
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
            label: 'EVA',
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
  patientNumQuest(event) {
    this.yQuest = [];
  
    this.chartSrvc.getData(203).then(datos => {
      const result = datos.filter(place => place.record_id == this.id);
  
      console.log("Datos Cuestionarios:", result);
  
      if (result.length === 0 || !result[0]?.num_eva) {
        console.warn("No hay datos de cuestionarios disponibles para este paciente.");
        this.yQuest = [0, 0, 0];  // O cualquier fallback
      } else {
        this.yQuest.push(
          +result[0].num_eva,
          +result[0].num_med,
         // +result[0].num_sintomas,
          +result[0].num_sintomasmama
        );
      }
  
      this.barChartMethod();
  
      if (event) event.target.complete();
    }).catch(error => {
      console.error("Error obteniendo cuestionarios:", error);
      if (event) event.target.complete();
    });
  }
  
  barChartMethod() {
    if (this.barChart) {
      this.barChart.destroy();
    }
  this.barChart = new Chart(this.barCanvas.nativeElement, {
    type: 'bar',
    data: {
      labels: ['EVA', 'MED', 'SÍNTOMAS'],
      datasets: [{
        label: 'Nº Cuestionarios',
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
            stepSize: 1
          }
        }
      }
    }
  });
  }
}

