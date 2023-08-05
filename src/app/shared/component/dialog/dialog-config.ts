import { InjectionToken, TemplateRef } from '@angular/core';

export class DialogData {
  type: DialogType;
  text?: string;
  template?: TemplateRef<any>;
  templateContext?: {};
}

export type DialogType = 'text' | 'loader' | 'alert';

export interface DialogConfig {
  animation?: {
    fadeOut: number;
    fadeIn: number;
  };
}

export const defaultDialogConfig: DialogConfig = {
  animation: {
    fadeOut: 300,
    fadeIn: 300,
  },
};

export const DIALOG_CONFIG_TOKEN = new InjectionToken('dialog-config');
