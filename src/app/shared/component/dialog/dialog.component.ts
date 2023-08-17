import { Component, OnInit, OnDestroy, Inject, inject, HostListener } from '@angular/core';
import { AnimationEvent } from '@angular/animations';

import { DialogData, DIALOG_CONFIG_TOKEN, DialogConfig } from './dialog-config';
import { DialogRef } from './dialog-ref';
import { DialogAnimations, DialogAnimationState } from './dialog-animation';
import { DialogService } from './dialog.service';

@Component({
  selector: 'app-dialog',
  templateUrl: './dialog.component.html',
  styleUrls: ['dialog.component.scss'],
  animations: [DialogAnimations.fadeDialog],
})

export class DialogComponent implements OnInit, OnDestroy {

  public DialogService = inject(DialogService);
  public animationState: DialogAnimationState = 'default';
  public inputValue: string = "";

  constructor(
    readonly data: DialogData,
    readonly ref: DialogRef,
    @Inject(DIALOG_CONFIG_TOKEN) public dialogConfig: DialogConfig
  ) { }

  /**
   * LIFECYCLE FUNCTIONS
  */

  public ngOnInit(): void {
  }

  public ngOnDestroy(): void {
  }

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
    const isFadeOut = (toState as DialogAnimationState) === 'closing';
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

  @HostListener('document:keydown.enter', ['$event'])
  public onEnterHandler() {
    this.close(this.inputValue);
  }

}
