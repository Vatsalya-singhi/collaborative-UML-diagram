import { InjectionToken, TemplateRef } from '@angular/core';

export class ContentMenuData {
  x: number;
  y: number;
}

export interface ContentMenuConfig {
  animation?: {
    fadeOut: number;
    fadeIn: number;
  };
}

export const defaultContentMenuConfig: ContentMenuConfig = {
  animation: {
    fadeOut: 300,
    fadeIn: 300,
  },
};

export const ContentMenu_CONFIG_TOKEN = new InjectionToken('ContentMenu-config');
