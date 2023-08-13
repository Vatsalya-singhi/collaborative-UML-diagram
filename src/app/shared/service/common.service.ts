import { Injectable } from '@angular/core';

import * as Y from 'yjs';
import { WebrtcProvider } from 'y-webrtc';
import { Observable, Subscriber } from 'rxjs';
import { UMLDiagram } from '../model/common.model';

@Injectable({
  providedIn: 'root'
})

export class CommonService {

  public MASTER_KEY = "MASTER_KEY"

  public provider: WebrtcProvider = null as any;
  public ydoc: Y.Doc = new Y.Doc();
  public yMap: Y.Map<string> = this.ydoc.getMap<string>();

  constructor() { }

  public setProvider(roomName: string, password: string) {
    this.provider = new WebrtcProvider(roomName, this.ydoc, {
      password: password,
      // signaling: ['wss://y-webrtc-ckynwnzncc.now.sh', 'wss://signaling.yjs.dev', 'wss://y-webrtc-signaling-eu.herokuapp.com', 'wss://y-webrtc-signaling-us.herokuapp.com'],
      signaling: ['ws://localhost:4444'],
      filterBcConns: false,
    });
    this.provider.connect();
    console.log("provider=> ", this.provider);
  }

  public setMap(content: UMLDiagram): Promise<string> {
    return new Promise((resolve, reject) => {
      this.ydoc.transact(() => {
        const obj = this.yMap.set(this.MASTER_KEY, JSON.stringify(content));
        resolve(obj);
      })
    })
  }

  public deleteMap() {
    this.ydoc.transact(() => {
      this.yMap.delete(this.MASTER_KEY);
    })
  }


  public observeChanges(): Observable<{ changes: any; data: UMLDiagram; }> {
    let obs$ = new Observable((observer: Subscriber<{ changes: any, data: any }>) => {
      this.yMap.observe((ymapEvent, transaction) => {

        if (ymapEvent.target === this.yMap) {
          const jsonObject = this.yMap.toJSON();
          const UMLObject = jsonObject[this.MASTER_KEY];
          const data = new UMLDiagram(JSON.parse(UMLObject));
          const dataObject = {
            changes: ymapEvent.changes,
            data: data,
          }
          observer.next(dataObject);


          // TEST PURPOSE ONLY
          // sample code.
          ymapEvent.changes.keys.forEach((change, key) => {
            if (change.action === 'add') {
              console.log(`Property "${key}" was added. Initial value: "${this.yMap.get(key)}".`)
            } else if (change.action === 'update') {
              console.log(`Property "${key}" was updated. New value: "${this.yMap.get(key)}". Previous value: "${change.oldValue}".`)
            } else if (change.action === 'delete') {
              console.log(`Property "${key}" was deleted. New value: undefined. Previous value: "${change.oldValue}".`)
            }
          })

        }
      })
    })
    return obs$;
  }

  public disconnectProvider() {
    try {
      this.provider?.disconnect();
    } catch (err) {
      console.error(err);
    }
  }

  public removeEventListener() {
    this.yMap.unobserveDeep((event: Y.YEvent<any>[]) => {
      console.log('on unobserve=>', event);
    })
  }

}
