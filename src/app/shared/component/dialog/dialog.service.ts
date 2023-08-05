import { Injectable, Injector, Inject } from '@angular/core';
import { GlobalPositionStrategy, Overlay, OverlayConfig } from '@angular/cdk/overlay';
import { ComponentPortal, PortalInjector } from '@angular/cdk/portal';

import { DialogComponent } from './dialog.component';
import { DIALOG_CONFIG_TOKEN, DialogConfig, DialogData } from './dialog-config';
import { DialogRef } from './dialog-ref';
import * as _ from 'lodash';

@Injectable({
  providedIn: 'root'
})
export class DialogService {

  public lastDialog: DialogRef;

  public extraOverlayConfig: OverlayConfig = {
    hasBackdrop: true,
    // height: '400px',
    // width: '600px',
    scrollStrategy: this.overlay.scrollStrategies.block(),
  }

  constructor(
    private overlay: Overlay,
    private parentInjector: Injector,
    @Inject(DIALOG_CONFIG_TOKEN) public dialogConfig: DialogConfig
  ) { }

  public show(data: DialogData): DialogRef {
    const overlayConfig = new OverlayConfig({
      positionStrategy: this.getPositionStrategy(),
      ...this.extraOverlayConfig,
    });
    const overlayRef = this.overlay.create(overlayConfig);

    const dialogRef = new DialogRef(overlayRef);
    this.lastDialog = dialogRef;

    const injector = this.getInjector(data, dialogRef, this.parentInjector);
    const dialogPortal = new ComponentPortal(DialogComponent, null, injector);

    overlayRef.attach(dialogPortal);
    return dialogRef;
  }

  public getPositionStrategy(): GlobalPositionStrategy {
    const position = this.overlay.position()
      .global()
      .centerHorizontally()
      .centerVertically();
    return position;
  }

  public getInjector(data: DialogData, dialogRef: DialogRef, parentInjector: Injector): PortalInjector {
    const tokens = new WeakMap();
    tokens.set(DialogData, data);
    tokens.set(DialogRef, dialogRef);
    return new PortalInjector(parentInjector, tokens);
  }

}
