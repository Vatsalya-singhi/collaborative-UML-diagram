import { OverlayRef } from '@angular/cdk/overlay';
import { BehaviorSubject, Observable, filter } from 'rxjs';

export class ContextMenuRef {

  public onDidDismissBehaviour: BehaviorSubject<any> = new BehaviorSubject<any>(null);

  constructor(private readonly overlay: OverlayRef) { }

  /**
   * PUBLIC FUNCTIONS
  */

  public close(): void {
    this.overlay.dispose();
  }

  public onDidDismiss(): Observable<any> {
    return this.onDidDismissBehaviour.pipe(filter(x => x !== null));
  }

  public isVisible(): HTMLElement {
    return this.overlay && this.overlay.overlayElement;
  }

  public getPosition(): DOMRect {
    return this.overlay.overlayElement.getBoundingClientRect()
  }

}
