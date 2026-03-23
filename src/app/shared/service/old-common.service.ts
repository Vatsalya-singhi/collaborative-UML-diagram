import { Injectable } from '@angular/core';

import * as Y from 'yjs';
import { WebrtcProvider } from 'y-webrtc';
import { Observable, Subscriber } from 'rxjs';
import { UMLDiagram, UMLElement } from '../model/common.model';

@Injectable({
  providedIn: 'root'
})

export class CommonService {

  public MASTER_KEY = "MASTER_KEY"

  public provider: WebrtcProvider = null as any;
  public ydoc: Y.Doc = new Y.Doc();
  public yMap: Y.Map<string> = this.ydoc.getMap<string>();

  public versionList: any[] = [];

  public selectedList: UMLElement[] = [];
  public pasteContent: UMLElement[] = [];

  // store observer so it can be unregistered
  private _yMapObserver?: (ymapEvent: Y.YMapEvent<string>, transaction: Y.Transaction) => void;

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
      try {
        this.ydoc.transact(() => {
          // store the stringified content under MASTER_KEY
          this.yMap.set(this.MASTER_KEY, JSON.stringify(content));
          // resolve with a meaningful value (MASTER_KEY)
          resolve(this.MASTER_KEY);
        })
      } catch (err) {
        reject(err);
      }
    })
  }

  public observeChanges(): Observable<{ changes: any; data: UMLDiagram; }> {
    return new Observable((observer: Subscriber<{ changes: any, data: any }>) => {
      // create handler and keep reference so it can be removed later
      this._yMapObserver = (ymapEvent: Y.YMapEvent<string>, transaction: Y.Transaction) => {
        if (ymapEvent.target === this.yMap) {
          try {
            const jsonObject = this.yMap.toJSON();
            const UMLObject = jsonObject[this.MASTER_KEY];
            if (!UMLObject) {
              // nothing to parse yet
              return;
            }
            let parsed: any;
            try {
              parsed = JSON.parse(UMLObject);
            } catch (err) {
              console.error('Failed to parse MASTER_KEY value from yMap', err);
              return;
            }
            const data = new UMLDiagram(parsed);
            const dataObject = {
              changes: ymapEvent.changes,
              data: data,
            }
            observer.next(dataObject);
            // UNDO AND REDO TOOLBAR CHANGES
            try {
              ymapEvent.changes.keys.forEach((change, key) => {
                let newValue = this.yMap.get(key);
                this.versionList.push(newValue);
              })
            } catch (err) {
              // ignore version push errors
            }
          } catch (err) {
            console.error('observeChanges handler error', err);
          }
        }
      };
      // register observer
      this.yMap.observe(this._yMapObserver);
      // teardown on unsubscribe
      return () => {
        try {
          if (this._yMapObserver) {
            this.yMap.unobserve(this._yMapObserver);
            this._yMapObserver = undefined;
          }
        } catch (err) {
          console.error('Error unregistering yMap observer', err);
        }
      };
    });
  }

  // public setMap(content: UMLDiagram): Promise<string> {
  //   return new Promise((resolve, reject) => {
  //     this.ydoc.transact(() => {
  //       const obj = this.yMap.set(this.MASTER_KEY, JSON.stringify(content));
  //       resolve(obj);
  //     })
  //   })
  // }

  // public observeChanges(): Observable<{ changes: any; data: UMLDiagram; }> {
  //   let obs$ = new Observable((observer: Subscriber<{ changes: any, data: any }>) => {
  //     this.yMap.observe((ymapEvent: Y.YMapEvent<string>, transaction: Y.Transaction) => {

  //       if (ymapEvent.target === this.yMap) {
  //         const jsonObject = this.yMap.toJSON();
  //         const UMLObject = jsonObject[this.MASTER_KEY];
  //         const data = new UMLDiagram(JSON.parse(UMLObject));
  //         const dataObject = {
  //           changes: ymapEvent.changes,
  //           data: data,
  //         }
  //         observer.next(dataObject);


  //         // UNDO AND REDO TOOLBAR CHANGES
  //         ymapEvent.changes.keys.forEach((change, key) => {
  //           let newValue = this.yMap.get(key);
  //           // if (change.action === 'add') {
  //           //   console.log(`Property "${key}" was added. Initial value: "${newValue}".`)
  //           // } else if (change.action === 'update') {
  //           //   console.log(`Property "${key}" was updated. New value: "${newValue}". Previous value: "${change.oldValue}".`)
  //           // } else if (change.action === 'delete') {
  //           //   console.log(`Property "${key}" was deleted. New value: undefined. Previous value: "${change.oldValue}".`)
  //           // }
  //           this.versionList.push(newValue);
  //         })

  //         // console.log(transaction);
  //       }
  //     })
  //   })
  //   return obs$;
  // }

  // public removeEventListener() {
  //   this.yMap.unobserveDeep((event: Y.YEvent<any>[]) => {
  //     console.log('on unobserve=>', event);
  //   })
  // }

  public removeEventListener() {
    // remove whichever observer we registered earlier
    try {
      if (this._yMapObserver) {
        this.yMap.unobserve(this._yMapObserver);
        this._yMapObserver = undefined;
      } else {
        // fallback: attempt to unobserveDeep with no-op (keeps behavior safe)
        // NOTE: unobserveDeep requires the same function reference; nothing to do here.
        console.log('No registered yMap observer to remove.');
      }
    } catch (err) {
      console.error('removeEventListener error', err);
    }
  }

  public disconnectProvider() {
    try {
      this.provider?.disconnect();
    } catch (err) {
      console.error(err);
    }
  }


}
