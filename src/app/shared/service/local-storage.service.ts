import { Injectable } from '@angular/core';
import { inject } from '@angular/core/testing';

@Injectable({
  providedIn: 'root'
})
export class LocalStorageService {

  constructor() { }

  public setValue(key: string, value: any) {
    localStorage.setItem(key, value);
  }

  public getValue(key: string) {
    return localStorage.getItem(key);
  }

}
