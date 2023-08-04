import { Component, OnInit, OnDestroy, Inject } from '@angular/core';
import { AnimationEvent } from '@angular/animations';
import { OverlayModule } from '@angular/cdk/overlay';

import { ToastData, TOAST_CONFIG_TOKEN, ToastConfig, defaultToastConfig } from './toast-config';
import { ToastRef } from './toast-ref';
import { toastAnimations, ToastAnimationState } from './toast-animation';

@Component({
  selector: 'app-toast',
  templateUrl: './toast.component.html',
  styleUrls: ['toast.component.css'],
  animations: [toastAnimations.fadeToast],
  // standalone: true,
  // imports: [
  //   OverlayModule,
  // ],
  // providers: [
  //   {
  //     provide: TOAST_CONFIG_TOKEN,
  //     useValue: { ...defaultToastConfig },
  //   },
  // ],
})

export class ToastComponent implements OnInit, OnDestroy {

  public animationState: ToastAnimationState = 'default';
  public iconType: string;
  public intervalId: NodeJS.Timeout;

  constructor(
    readonly data: ToastData,
    readonly ref: ToastRef,
    @Inject(TOAST_CONFIG_TOKEN) public toastConfig: ToastConfig
  ) {
    this.iconType = data.type === 'success' ? 'done' : data.type;
  }

  /**
   * LIFECYCLE FUNCTIONS
  */

  public ngOnInit(): void {
    this.intervalId = setTimeout(() => this.animationState = 'closing', 50000);
  }

  public ngOnDestroy(): void {
    clearTimeout(this.intervalId);
  }

  /**
   * PUBLIC FUNCTIONS
  */

  public close(): void {
    this.ref.close();
  }

  public onFadeFinished(event: AnimationEvent): void {
    const { toState } = event;
    const isFadeOut = (toState as ToastAnimationState) === 'closing';
    const itFinished = this.animationState === 'closing';

    if (isFadeOut && itFinished) {
      this.close();
    }

  }


}
