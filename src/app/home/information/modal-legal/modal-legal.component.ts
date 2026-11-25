import { Component, OnInit } from '@angular/core';
import { ModalController } from '@ionic/angular';

@Component({
  selector: 'app-modal-legal',
  templateUrl: './modal-legal.component.html',
  styleUrls: ['./modal-legal.component.scss'],
})
export class ModalLegalComponent implements OnInit {

  constructor(private modalCntrl: ModalController) { }

  ngOnInit() {}

  leaveModal(): void {
		this.modalCntrl.dismiss({
      'dismissed': true
    });
  }

}
