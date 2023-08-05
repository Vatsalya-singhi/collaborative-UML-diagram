import { OverlayRef } from '@angular/cdk/overlay';

export class DialogRef {

  constructor(private readonly overlay: OverlayRef) { }

  /**
   * PUBLIC FUNCTIONS
  */

  public close(): void {
    this.overlay.dispose();
  }

  public isVisible(): HTMLElement {
    return this.overlay && this.overlay.overlayElement;
  }

  public getPosition(): DOMRect {
    return this.overlay.overlayElement.getBoundingClientRect()
  }

}
