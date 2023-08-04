import { NgModule } from '@angular/core'
import { FullscreenOverlayContainer, OverlayContainer, OverlayModule } from '@angular/cdk/overlay';

import { ToastComponent } from './toast.component';
import { defaultToastConfig, TOAST_CONFIG_TOKEN } from './toast-config';

@NgModule({
  imports: [OverlayModule],
  declarations: [ToastComponent],
})
export class ToastModule {
  public static forRoot(config = defaultToastConfig) {
    return {
      ngModule: ToastModule,
      providers: [
        {
          provide: TOAST_CONFIG_TOKEN,
          useValue: { ...defaultToastConfig, ...config },
        },
        {
          provide: OverlayContainer,
          useClass: FullscreenOverlayContainer
        }
      ],
    };
  }
}
