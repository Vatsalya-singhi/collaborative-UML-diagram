import { InjectionToken, TemplateRef } from '@angular/core';

type buttonType = { text: string, value?: any, cssClass?: string, handler?: (a?: any) => any };
export class DialogData {
  type: DialogType;
  header?: string;
  text?: string;
  template?: TemplateRef<any>;
  templateContext?: { buttons: buttonType[] };
}

export type DialogType = 'text' | 'loader' | 'alert' | 'confirm' | 'prompt';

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
