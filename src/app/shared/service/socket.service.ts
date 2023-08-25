import { Injectable, OnDestroy, inject } from '@angular/core';
import { Auth } from '@angular/fire/auth';
import { Socket } from 'ngx-socket-io';
import { Observable, BehaviorSubject } from 'rxjs';
import { tap } from 'rxjs/operators';

@Injectable({
  providedIn: 'root'
})

export class SocketService implements OnDestroy {

  public socket = inject(Socket);
  public auth: Auth = inject(Auth);

  public configuration: any = {};
  public userList$: BehaviorSubject<any[]> = new BehaviorSubject(null as any);
  public alive = true;

  public userName: string;
  public userID: string;

  constructor() { }

  public ngOnInit(): void {
    this.auth.onAuthStateChanged((credential) => {
      this.userName = credential?.displayName ?? "";
      this.userID = credential?.uid ?? "";
    })
  }

  public ngOnDestroy(): void {
    this.alive = false;
    this.socket.disconnect();
    this.socket.removeAllListeners();
  }

  /**
   * Emitters
   */
  public sendPoints(action: string, points: any): void {
    this.socket.emit('send-points', {
      action,
      points,
      room: this.configuration.room,
      authID: this.userID,
    });
  }

  public specialPoints(points: any, to: any, room: string): void {
    this.socket.emit('special-points', {
      action: 'special',
      points,
      to,
      room: this.configuration.room || room,
      authID: this.userID,
    });
  }

  // FRESH START
  public createRoom(roomName: string, password: string, editCan: boolean, authID: string, photoURL: string): Promise<any> {
    this.configuration = {
      username: this.userName,
      room: roomName,
      password,
      role: 'creator',
      editCan,
      authID,
      photoURL,
    };
    this.socket.emit('create-room', this.configuration);
    return this.socket.fromOneTimeEvent('create-room-callback');
  }

  public joinRoom(roomName: string, password: string, userName: string, role: string = 'joinee', authID: string, photoURL: string): Promise<any> {
    this.configuration = {
      username: (userName && userName.length > 0) ? userName : (this.userName ? this.userName : 'New User'),
      room: roomName,
      password,
      role,
      authID,
      photoURL
    };
    this.socket.emit('join-room', this.configuration);
    return this.socket.fromOneTimeEvent('join-room-callback');
  }

  public leaveRoom() {
    this.socket.emit('leave-room');
    localStorage.removeItem('room');
    this.configuration = {};
  }

  public updateConfig(roomName: string, id: string, editCan: boolean) { // new editCan
    const payload = {
      roomName,
      id,
      editCan,
    };
    this.socket.emit('update-config', payload);
    return this.socket.fromOneTimeEvent('update-config-callback');
  }
  /**
   * Event Listeners
   */

  public fetchMessage(): Observable<any> {
    return this.socket.fromEvent('message');
  }

  public roomUsers(): Observable<any> {
    return this.socket.fromEvent('room-users');
  }

  public fetchPoints(): Observable<any> {
    return this.socket.fromEvent('fetch-points');
  }

  public specialCall(): Observable<any> {
    return this.socket.fromEvent('specialCall');
  }

  // have to use this
  public config(): Observable<any> {
    return this.socket.fromEvent('config');
  }

  public errorCases(): Observable<any> {
    return this.socket.fromEvent('error').pipe(
      tap(str => {
        if (str === 'Room with similar name already exist..') {
          this.configuration = {};
        }
        if (str === 'No room exists') {
          this.configuration = {};
        }
        if (str === 'User already joined') {

        }
        console.log('str=>', str);
      })
    );
  }


  // testing was commented
  // public setUpSocket() {
  //     if (this.socket.ioSocket.disconnected) {
  //         console.log('Disconnected trying to connect back');
  //         // debugger;
  //         this.socket.connect();
  //         this.socket.on('connection',()=>{
  //             debugger;
  //             console.log('connection set up complete');
  //         });
  //     }
  // }


  /**
   * Video Functions
   */

  public sendBroadcast() {
    return this.socket.emit('broadcast', {
      room: this.configuration.room
    });
  }

  public sendWatcher(id: string) {
    return this.socket.emit('watcher', {
      id
    });
  }

  public sendCandidate(id: any, candidate: RTCIceCandidate) {
    return this.socket.emit('candidate', {
      id,
      candidate,
      // candidate : encodeURIComponent(JSON.stringify(candidate))
    });
  }

  public sendOffer(id: any, offer: RTCSessionDescription) {
    return this.socket.emit('offer', {
      id,
      offer,
      // localDescription : localDescription,
      // localDescription : encodeURIComponent(JSON.stringify(localDescription))
    });
  }

  public sendAnswer(id: any, answer: any) {
    return this.socket.emit('answer', {
      id,
      answer,
      // localDescription : encodeURIComponent(JSON.stringify(localDescription)),
    });
  }

  /**
   * Video Event Listeners
   */

  public broadcastListener(): Observable<any> {
    return this.socket.fromEvent('broadcast');
  }

  public watchListener(): Observable<any> {
    return this.socket.fromEvent('watcher');
  }

  public offerListen(): Observable<any> {
    return this.socket.fromEvent('offer');
  }

  public answerListen(): Observable<any> {
    return this.socket.fromEvent('answer');
  }

  public candidateListen(): Observable<any> {
    return this.socket.fromEvent('candidate');
  }

  public disconnectPeer(): Observable<any> {
    return this.socket.fromEvent('disconnectPeer');
  }
}
