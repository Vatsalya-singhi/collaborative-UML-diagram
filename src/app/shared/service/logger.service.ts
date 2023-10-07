import { Injectable, inject } from '@angular/core';
import { FirestoreService } from './firestore.service';

@Injectable({
  providedIn: 'root'
})
export class LoggerService {

  public db = inject(FirestoreService);

  constructor() { }

  public log(object: any): Promise<void> {
    const payload = {
      ...object,
      id: this.db.newId(),
    };
    return this.db.updateDocument('logs', payload.id, payload);
  }

}
