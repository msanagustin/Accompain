import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { IonicModule } from '@ionic/angular';
import { AsistenteComponent } from './asistente/asistente.component';
import { FinEnvioComponent } from './fin-envio/fin-envio.component';
import { TamanoLetraComponent } from './tamano-letra/tamano-letra.component';
import { AvisoUrgenciasComponent } from './aviso-urgencias/aviso-urgencias.component';

@NgModule({
  imports: [CommonModule, IonicModule],
  declarations: [AsistenteComponent, FinEnvioComponent, TamanoLetraComponent, AvisoUrgenciasComponent],
  exports: [AsistenteComponent, FinEnvioComponent, TamanoLetraComponent, AvisoUrgenciasComponent]
})
export class ComponentesModule {}
