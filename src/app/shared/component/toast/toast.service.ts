import { Injectable, Injector, Inject } from '@angular/core';
import { GlobalPositionStrategy, Overlay, OverlayConfig } from '@angular/cdk/overlay';
import { ComponentPortal, PortalInjector } from '@angular/cdk/portal';

import { ToastComponent } from './toast.component';
import { ToastData, TOAST_CONFIG_TOKEN, ToastConfig } from './toast-config';
import { ToastRef } from './toast-ref';

import * as _ from 'lodash';
@Injectable({
  providedIn: 'root'
})
export class ToastService {

  public toastList: ToastRef[] = [];

  public extraOverlayConfig: OverlayConfig = {
    // hasBackdrop: true,
    // height: '400px',
    // width: '600px',
    // scrollStrategy: this.overlay.scrollStrategies.block(),
  }

  constructor(
    private overlay: Overlay,
    private parentInjector: Injector,
    @Inject(TOAST_CONFIG_TOKEN) public toastConfig: ToastConfig
  ) { }

  public show(data: ToastData): ToastRef {
    const overlayConfig = new OverlayConfig({
      positionStrategy: this.getPositionStrategy(),
      ...this.extraOverlayConfig,
    });
    const overlayRef = this.overlay.create(overlayConfig);

    const toastRef = new ToastRef(overlayRef);
    this.toastList.push(toastRef);

    const injector = this.getInjector(data, toastRef, this.parentInjector);
    const toastPortal = new ComponentPortal(ToastComponent, null, injector);

    overlayRef.attach(toastPortal);
    return toastRef;
  }

  public getPositionStrategy(): GlobalPositionStrategy {
    const position = this.overlay.position()
      .global()
      .top(this.getPosition())
      .right(this.toastConfig?.position?.right + 'px');
    return position;
  }

  public getPosition(): string {
    _.remove(this.toastList, (t: ToastRef) => t.isVisible() ? false : true);
    if (this.toastList.length === 0) {
      return `${this.toastConfig?.position?.top}px`;
    }
    const lastToastRef = this.toastList[this.toastList.length - 1];
    let toastBottom = lastToastRef.getPosition().bottom;
    return `${toastBottom}px`;
  }

  public getInjector(data: ToastData, toastRef: ToastRef, parentInjector: Injector): PortalInjector {
    const tokens = new WeakMap();
    tokens.set(ToastData, data);
    tokens.set(ToastRef, toastRef);
    return new PortalInjector(parentInjector, tokens);
  }

  public removeRef(ref: ToastRef): void {
    _.remove(this.toastList, (toast) => toast.id === ref.id);
  }

}
