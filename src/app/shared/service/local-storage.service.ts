import { Injectable } from '@angular/core';
@Injectable({
  providedIn: 'root'
})
export class LocalStorageService {

  constructor() { }

  public setValue(key: string, value: any): void {
    localStorage.setItem(key, value);
  }

  public getValue(key: string): string {
    return localStorage.getItem(key) ?? "";
  }

}
