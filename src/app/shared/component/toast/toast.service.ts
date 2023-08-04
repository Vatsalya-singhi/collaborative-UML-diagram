import { Injectable, Injector, Inject } from '@angular/core';
import { Overlay, OverlayConfig, } from '@angular/cdk/overlay';
import { ComponentPortal, PortalInjector } from '@angular/cdk/portal';

import { ToastComponent } from './toast.component';
import { ToastData, TOAST_CONFIG_TOKEN, ToastConfig } from './toast-config';
import { ToastRef } from './toast-ref';

@Injectable({
  providedIn: 'root'
})
export class ToastService {
  private lastToast: ToastRef;

  constructor(
    private overlay: Overlay,
    private parentInjector: Injector,
    @Inject(TOAST_CONFIG_TOKEN) public toastConfig: ToastConfig
  ) { }

  public show(data: ToastData) {
    // const config: any = {};
    const positionStrategy = this.getPositionStrategy();
    const overlayConfig = new OverlayConfig({
      positionStrategy: positionStrategy,
      // height: '400px',
      // width: '600px',
      // hasBackdrop: config?.hasBackdrop,
      // backdropClass: config?.backdropClass,
      // panelClass: config?.panelClass,
      // panelClass: 'pos-absolute',
      scrollStrategy: this.overlay.scrollStrategies.block(),
    })
    const overlayRef = this.overlay.create(overlayConfig);

    const toastRef = new ToastRef(overlayRef);
    this.lastToast = toastRef;

    const injector = this.getInjector(data, toastRef, this.parentInjector);
    const toastPortal = new ComponentPortal(ToastComponent, null, injector);

    overlayRef.attach(toastPortal);
    return toastRef;
  }

  public getPositionStrategy() {
    const position = this.overlay.position()
      .global()
      // .centerHorizontally()
      // .centerVertically();
      .top(this.getPosition())
      .right(this.toastConfig?.position?.right + 'px');
    return position;
  }

  public getPosition() {
    const lastToastIsVisible = this.lastToast && this.lastToast.isVisible();
    const position = lastToastIsVisible
      ? this.lastToast.getPosition().bottom
      : this.toastConfig?.position?.top;

    return position + 'px';
  }

  public getInjector(data: ToastData, toastRef: ToastRef, parentInjector: Injector) {
    const tokens = new WeakMap();

    tokens.set(ToastData, data);
    tokens.set(ToastRef, toastRef);

    return new PortalInjector(parentInjector, tokens);
  }
}
