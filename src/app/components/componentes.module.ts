import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { IonicModule } from '@ionic/angular';
import { AsistenteComponent } from './asistente/asistente.component';
import { FinEnvioComponent } from './fin-envio/fin-envio.component';
import { TamanoLetraComponent } from './tamano-letra/tamano-letra.component';

@NgModule({
  imports: [CommonModule, IonicModule],
  declarations: [AsistenteComponent, FinEnvioComponent, TamanoLetraComponent],
  exports: [AsistenteComponent, FinEnvioComponent, TamanoLetraComponent]
})
export class ComponentesModule {}
