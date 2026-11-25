import { ModalController } from '@ionic/angular';
import { Component, OnInit } from '@angular/core';
import { EvaComponent } from './eva/eva.component';
import { MedicationComponent } from './medication/medication.component';

//import { FeedbackComponent } from './feedback/feedback.component';

import { FeedbackService } from 'src/app/services/feedback/feedback.service';

@Component({
  selector: 'app-diary',
  templateUrl: './diary.page.html',
  styleUrls: ['./diary.page.scss'],
})
export class DiaryPage  {

  app_fd: string = '0';

  constructor(
    private modalCntrl: ModalController,
    private feedbackSrvc: FeedbackService) { }

  // ngOnInit() {
  //   this.app_fd=this.feedbackSrvc.getFeedbackStatus();
  // }

  // ionViewWillEnter(){
  //   this.app_fd=this.feedbackSrvc.getFeedbackStatus();
  // }

  async presentEvaModal() {
    const modal = await this.modalCntrl.create({
      component: EvaComponent
    });
    return await modal.present();
  }

  async presentMedicationModal() {
    const modal = await this.modalCntrl.create({
      component: MedicationComponent
    });
    return await modal.present();
  }

  // async presentFeedbackModal() {
  //   const modal = await this.modalCntrl.create({
  //     component: FeedbackComponent
  //   });
  //   return await modal.present();
  // }

}
