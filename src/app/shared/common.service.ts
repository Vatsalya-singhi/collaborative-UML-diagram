import { Injectable } from '@angular/core';

import * as Y from 'yjs';
import { WebrtcProvider } from 'y-webrtc';
import { Observable } from 'rxjs';
import { UMLDiagram } from './model/common.model';

@Injectable({
  providedIn: 'root'
})

export class CommonService {

  public provider: WebrtcProvider = null as any;
  public ydoc: Y.Doc = new Y.Doc();
  public yMap: Y.Map<UMLDiagram> = this.ydoc.getMap<UMLDiagram>(); // null as any;

  constructor() { }

  public setProvider(roomName: string, password: string) {
    this.provider = new WebrtcProvider(roomName, this.ydoc, {
      password: password,
      signaling: ['ws://localhost:4444'], // 'wss://y-webrtc-ckynwnzncc.now.sh', 'wss://signaling.yjs.dev', 'wss://y-webrtc-signaling-eu.herokuapp.com', 'wss://y-webrtc-signaling-us.herokuapp.com'
      filterBcConns: false,
    });
    this.provider.connect();
    console.log("provider=> ", this.provider);
    // this.yMap = this.ydoc.getMap<UMLDiagram>();
  }

  public getMap() {
    return this.yMap.get("MAIN_OBJECT") ?? null;
  }

  public setMap(content: UMLDiagram) {
    this.ydoc.transact(() => {
      this.yMap.set("MAIN_OBJECT", content);
    })
  }

  public deleteMap() {
    this.ydoc.transact(() => {
      this.yMap.delete("MAIN_OBJECT");
    })
  }


  public observeChanges() {
    let obs$ = new Observable(observer => {
      this.yMap.observe((ymapEvent, transaction) => {
        if (ymapEvent.target === this.yMap) {
          observer.next({
            changes: ymapEvent.changes, // .delta
            data: this.yMap.toJSON(),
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
    this.yMap.unobserveDeep((event: Y.YEvent<any>[]) => {
      console.log('on unobserve=>', event);
    })
  }

}
