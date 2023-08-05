import { OverlayRef } from '@angular/cdk/overlay';

export class ToastRef {

  public id: string;

  constructor(private readonly overlay: OverlayRef) {
    this.id = crypto.randomUUID();
  }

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
