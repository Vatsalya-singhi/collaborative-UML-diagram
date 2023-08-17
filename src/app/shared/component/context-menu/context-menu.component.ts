import { Component, Inject, inject, HostListener } from '@angular/core';
import { AnimationEvent } from '@angular/animations';

import { ContentMenuData, ContentMenu_CONFIG_TOKEN, ContentMenuConfig } from './context-menu-config';
import { ContextMenuRef } from './context-menu-ref';
import { ContentMenuAnimations, ContentMenuAnimationState } from './context-menu-animation';
import { ContentMenuService } from './context-menu.service';
import { CommonService } from '../../service/common.service';

@Component({
  selector: 'app-contextmenu',
  templateUrl: './context-menu.component.html',
  styleUrls: ['context-menu.component.scss'],
  animations: [ContentMenuAnimations.fadeContentMenu],
})

export class ContentMenuComponent {

  public ContentMenuService = inject(ContentMenuService);
  public commonService = inject(CommonService);

  public animationState: ContentMenuAnimationState = 'default';
  public inputValue: string = "";

  constructor(
    readonly data: ContentMenuData,
    readonly ref: ContextMenuRef,
    @Inject(ContentMenu_CONFIG_TOKEN) public ContentMenuConfig: ContentMenuConfig
  ) { }

  /**
   * PUBLIC FUNCTIONS
  */

  public close(value: any = null): void {
    this.ref.onDidDismissBehaviour.next({ result: value });
    this.inputValue = "";
    this.ref.close();
  }

  public onFadeFinished(event: AnimationEvent): void {
    const { toState } = event;
    const isFadeOut = (toState as ContentMenuAnimationState) === 'closing';
    const itFinished = this.animationState === 'closing';

    if (isFadeOut && itFinished) {
      this.close();
    }

  }


  /**
   * EVENT LISTENERS
  */

  @HostListener('document:keydown.escape', ['$event'])
  public onEscapeHandler() {
    this.close();
  }

}
