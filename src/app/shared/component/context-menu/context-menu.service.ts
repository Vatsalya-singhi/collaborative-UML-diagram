import { Injectable, Injector, Inject } from '@angular/core';
import { GlobalPositionStrategy, Overlay, OverlayConfig } from '@angular/cdk/overlay';
import { ComponentPortal, PortalInjector } from '@angular/cdk/portal';

import { ContentMenuComponent } from './context-menu.component';
import { ContentMenu_CONFIG_TOKEN, ContentMenuConfig, ContentMenuData } from './context-menu-config';
import { ContextMenuRef } from './context-menu-ref';
import * as _ from 'lodash';

@Injectable({
  providedIn: 'root'
})
export class ContentMenuService {

  public lastContentMenu: ContextMenuRef;

  constructor(
    private overlay: Overlay,
    private parentInjector: Injector,
    @Inject(ContentMenu_CONFIG_TOKEN) public ContentMenuConfig: ContentMenuConfig
  ) { }

  public show(data: ContentMenuData): ContextMenuRef {
    this.lastContentMenu?.close();
    const positionStrategy = this.overlay.position()
      .flexibleConnectedTo({ x: data.x, y: data.y })
      .withPositions([
        {
          originX: 'end',
          originY: 'bottom',
          overlayX: 'end',
          overlayY: 'top',
        }
      ]);

    const overlayConfig = new OverlayConfig({
      positionStrategy: positionStrategy,
      scrollStrategy: this.overlay.scrollStrategies.block(),
    });
    const overlayRef = this.overlay.create(overlayConfig);

    const menuRef = new ContextMenuRef(overlayRef);
    this.lastContentMenu = menuRef;

    const injector = this.getInjector(data, menuRef, this.parentInjector);
    const ContentMenuPortal = new ComponentPortal(ContentMenuComponent, null, injector);

    overlayRef.attach(ContentMenuPortal);
    return menuRef;
  }


  public getInjector(data: ContentMenuData, contentMenuRef: ContextMenuRef, parentInjector: Injector): PortalInjector {
    const tokens = new WeakMap();
    tokens.set(ContentMenuData, data);
    tokens.set(ContextMenuRef, contentMenuRef);
    return new PortalInjector(parentInjector, tokens);
  }

}
