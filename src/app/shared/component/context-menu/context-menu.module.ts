import { NgModule } from '@angular/core'
import { FullscreenOverlayContainer, OverlayContainer, OverlayModule } from '@angular/cdk/overlay';

import { ContentMenuComponent } from './context-menu.component';
import { defaultContentMenuConfig, ContentMenu_CONFIG_TOKEN } from './context-menu-config';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';

@NgModule({
  imports: [OverlayModule, CommonModule, FormsModule],
  declarations: [ContentMenuComponent],
})
export class ContentMenuModule {
  public static forRoot(config = defaultContentMenuConfig) {
    return {
      ngModule: ContentMenuModule,
      providers: [
        {
          provide: ContentMenu_CONFIG_TOKEN,
          useValue: { ...defaultContentMenuConfig, ...config },
        },
        {
          provide: OverlayContainer,
          useClass: FullscreenOverlayContainer
        }
      ],
    };
  }
}
