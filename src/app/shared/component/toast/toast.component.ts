import { Component, OnInit, OnDestroy, Inject, inject } from '@angular/core';
import { AnimationEvent } from '@angular/animations';

import { ToastData, TOAST_CONFIG_TOKEN, ToastConfig } from './toast-config';
import { ToastRef } from './toast-ref';
import { toastAnimations, ToastAnimationState } from './toast-animation';
import { ToastService } from './toast.service';

@Component({
  selector: 'app-toast',
  templateUrl: './toast.component.html',
  styleUrls: ['toast.component.scss'],
  animations: [toastAnimations.fadeToast],
})

export class ToastComponent implements OnInit, OnDestroy {

  public toastService = inject(ToastService);
  public animationState: ToastAnimationState = 'default';
  public intervalId: NodeJS.Timeout;

  constructor(
    readonly data: ToastData,
    readonly ref: ToastRef,
    @Inject(TOAST_CONFIG_TOKEN) public toastConfig: ToastConfig
  ) { }

  /**
   * LIFECYCLE FUNCTIONS
  */

  public ngOnInit(): void {
    this.intervalId = setTimeout(() => this.animationState = 'closing', 5000);
  }

  public ngOnDestroy(): void {
    clearTimeout(this.intervalId);
  }

  /**
   * PUBLIC FUNCTIONS
  */

  public close(): void {
    this.ref.close();
    this.toastService.removeRef(this.ref);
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
