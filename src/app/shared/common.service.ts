import { Injectable } from '@angular/core';

import * as Y from 'yjs';
import { WebrtcProvider } from 'y-webrtc';
import { Observable } from 'rxjs';

export interface minijob {
  key: string;
  value: number
}

@Injectable({
  providedIn: 'root'
})

export class CommonService {

  public ydoc = new Y.Doc();
  public provider: WebrtcProvider = null as any;

  public yJobArray: Y.Array<minijob> = null as any;


  constructor() { }

  public setProvider(roomName: string, password: string) {
    this.provider = new WebrtcProvider(roomName, this.ydoc, {
      password: password,
      signaling: ['ws://localhost:4444'], // 'wss://y-webrtc-ckynwnzncc.now.sh', 'wss://signaling.yjs.dev', 'wss://y-webrtc-signaling-eu.herokuapp.com', 'wss://y-webrtc-signaling-us.herokuapp.com'
      filterBcConns: false,
    });
    this.provider.connect();
    console.log("provider=> ", this.provider);
    console.log("provider connected status =>", this.provider.connected);

    this.yJobArray = this.ydoc.getArray('list_of_minijobs');
  }

  public pushYJob(content: minijob[]) {
    this.yJobArray.push(content);
  }

  public deleteYJob(index: number) {
    this.yJobArray.delete(index, 1);
  }

  public updateYJob(index: number, content: minijob[]) {
    this.ydoc.transact(() => {
      this.yJobArray.delete(index, 1);
      this.yJobArray.insert(index, content);
    })
  }

  public observeChanges() {
    let obs$ = new Observable(observer => {
      this.yJobArray.observe((yarrayEvent, transaction) => {
        if (yarrayEvent.target === this.yJobArray) {
          observer.next({
            delta: yarrayEvent.changes.delta,
            array: this.yJobArray.toArray(),
          })
        }
      })
    })
    return obs$;
  }

  public disconnectProvider() {
    if (this.provider.connected) {
      this.provider.disconnect();
    }
  }

  public removeEventListener() {
    this.yJobArray.unobserveDeep((event: Y.YEvent<any>[]) => {
      console.log('on unobserve=>', event);
    })
  }

}
