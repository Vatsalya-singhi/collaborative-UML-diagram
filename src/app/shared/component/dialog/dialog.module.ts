import { NgModule } from '@angular/core'
import { FullscreenOverlayContainer, OverlayContainer, OverlayModule } from '@angular/cdk/overlay';

import { DialogComponent } from './dialog.component';
import { defaultDialogConfig, DIALOG_CONFIG_TOKEN } from './dialog-config';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';

@NgModule({
  imports: [OverlayModule, CommonModule, FormsModule],
  declarations: [DialogComponent],
})
export class DialogModule {
  public static forRoot(config = defaultDialogConfig) {
    return {
      ngModule: DialogModule,
      providers: [
        {
          provide: DIALOG_CONFIG_TOKEN,
          useValue: { ...defaultDialogConfig, ...config },
        },
        {
          provide: OverlayContainer,
          useClass: FullscreenOverlayContainer
        }
      ],
    };
  }
}
