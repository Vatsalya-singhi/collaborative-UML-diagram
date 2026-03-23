import { ChangeDetectorRef, Component } from '@angular/core';
import { Auth } from '@angular/fire/auth';
import { map, takeWhile } from 'rxjs';
import { SocketService } from 'src/app/shared/service/socket.service';
import * as _ from 'lodash';

@Component({
  selector: 'app-call-panel',
  templateUrl: './call-panel.component.html',
  styleUrls: ['./call-panel.component.scss']
})
export class CallPanelComponent {

  public showFlag: boolean = true;
  public alive: boolean = true;

  public localStream: MediaStream;
  public micFlag = true;
  public camFlag = true;
  public camSide = 'user';
  public offerOptions: RTCOfferOptions = {
    iceRestart: true,
    offerToReceiveAudio: true,
    offerToReceiveVideo: true,
  };

  public peerConnections: peerConnectionInterface = {};
  public connectionConfig: any = {
    iceServers: [
      {
        urls: [
          'stun:stun.l.google.com:19302',
          'stun:stun1.l.google.com:19302',
          'stun:stun2.l.google.com:19302',
          'stun:stun3.l.google.com:19302',
          'stun:stun4.l.google.com:19302',
          // commented below for testing
          // 'stun:stun.ekiga.net',
          // 'stun:stun.ideasip.com',
          // 'stun:stun.rixtelecom.se',
          // 'stun:stun.schlund.de',
          // 'stun:stun.stunprotocol.org:3478',
          // 'stun:stun.voiparound.com',
          // 'stun:stun.voipbuster.com',
          // 'stun:stun.voipstunt.com',
          // 'stun:stun.voxgratia.org'
        ]
      },
    ],
    iceCandidatePoolSize: 10,
  };

  public userVideo: HTMLMediaElement;
  public otherVideo1: HTMLMediaElement;

  public audioOptions: any[] = [];
  public videoOptions: any[] = [];
  public audioSource: any = null;
  public videoSource: any = null;

  public idList: string[] = [];
  public userList: any = {};
  public currentUserInitials = "";


  constructor(
    public socket: SocketService,
    public cdr: ChangeDetectorRef,
    public auth: Auth,
  ) {
    (navigator as any).getUserMedia = (navigator as any).getUserMedia || (navigator as any).webkitGetUserMedia || (navigator as any).mozGetUserMedia || (navigator as any).msGetUserMedia;
    //invoke all listeners
    this.broadcastListen();
    this.watchListener();
    this.offerListener();
    this.answerListen();
    this.candidateListen();
    this.disconnectPeer();

  }

  public ngOnInit(): void {
    this.currentUserInitials = this.getInitials(this.auth.currentUser?.displayName ?? "User");

    this.socket.userList$
      .pipe(
        map((userList: any[]) => {
          var result = _.reduce(userList, (dict, obj) => {
            let key = obj.id as string;
            let val = this.getInitials(obj.username) as string;
            dict[key] = val;
            return dict;
          }, {} as any);
          return result;
        }),
        takeWhile(() => this.alive)
      )
      .subscribe((userList) => {
        this.userList = userList;
        console.log('userList=>', userList);
      })
  }

  public ngAfterViewInit(): void {
    this.userVideo = (document.getElementById('userVideo') as HTMLMediaElement)!;
    this.userVideo.muted = true;
    this.userVideo.autoplay = true;

    this.getStream(false).then(() => {
      this.socket.sendBroadcast();
    })
  }

  public ngOnDestroy(): void {
    this.alive = false;
  }

  public broadcastListen() {
    this.socket.broadcastListener()
      .pipe(takeWhile(() => this.alive))
      .subscribe(({ id }: any) => {
        if (id === this.socket.configuration.id) {
          console.log('same socket id');
        } else {
          this.socket.sendWatcher(id); //sending joinee id back
        }
      }, (err) => {
        console.log('err=>', err);
      });
  }

  public watchListener() {
    this.socket.watchListener()
      .pipe(takeWhile(() => this.alive))
      .subscribe(async ({ id }: any) => {
        // aka existing room member ID and not newly joined ID

        this.peerConnections[id] = new RTCPeerConnection(this.connectionConfig);

        //new video element
        const otherVidElement: HTMLMediaElement = await this.createNewElementPromise(id);

        if (!otherVidElement || otherVidElement == null) {
          console.error('otherVidElement not created');
        }

        // add iceCandidate Listener and sending method
        this.peerConnections[id].onicecandidate = (event: RTCPeerConnectionIceEvent) => this.onicecandidateListener(event, id);

        // log connection state
        this.peerConnections[id].oniceconnectionstatechange = (event: Event) => {
          if (this.peerConnections[id]) {
            // console.log('iceConnectionState=>', this.peerConnections[id].iceConnectionState);
            // console.log('connectionState=>', this.peerConnections[id].connectionState);
          }
        };

        //Wait for their video stream
        this.peerConnections[id].ontrack = (event: RTCTrackEvent) => {
          console.error("ontrack=>", event);

          if (otherVidElement) {
            if (!otherVidElement.srcObject) {
              otherVidElement.srcObject = event.streams[0];
            }

            event.track.onended = (ev) => {
              otherVidElement.src = null!;
              (otherVidElement.srcObject as MediaStream) = null!;
              otherVidElement.style.display = "none";
            };
          }
        };

        // sent offer on negotiate
        this.peerConnections[id].onnegotiationneeded = (ev) => {
          if (this.peerConnections[id].iceConnectionState !== 'completed' || this.peerConnections[id].connectionState === 'failed') {
            this.getUserMediaAndCallSendOfferFunc(id);
          }
        };

        this.getUserMediaAndCallSendOfferFunc(id);

      });
  }

  public getUserMediaAndCallSendOfferFunc(id: string) {
    this.getUserMediaCommonFunctionCall(id)
      .then(() => {
        console.log('stream added');
      }).catch((err) => {
        console.log('err=>', err);
      }).finally(() => {
        this.createAndSendOffer(id);
      });
  }

  public createAndSendOffer(id: string) {
    this.peerConnections[id]
      .createOffer(this.offerOptions)
      .then(async (offer: RTCSessionDescriptionInit) => {
        if (this.peerConnections[id].signalingState !== 'stable') {
          console.log('-- The connection isn\'t stable yet; postponing...');
          return;
        }

        this.peerConnections[id].setLocalDescription(offer).then(() => {
          console.log('sending Offer');
          this.socket.sendOffer(id, this.peerConnections[id].localDescription!);
        }).catch((err) => {
          console.error('local desc was not set & offer not sent');
        });
      }, (err) => {
        console.log('offer not created=>', err);
      });
  }

  public offerListener() {
    this.socket.offerListen()
      .pipe(takeWhile(() => this.alive))
      .subscribe(async (data) => {
        const id: string = data.id;
        const offer: RTCSessionDescription = data.offer;

        if (!this.peerConnections[id] || this.peerConnections[id] == null) {
          this.peerConnections[id] = new RTCPeerConnection(this.connectionConfig);
        }

        //new video element
        const otherVidElement: HTMLMediaElement = await this.createNewElementPromise(id);

        if (!otherVidElement || otherVidElement == null) {
          console.log('otherVidElement not created');
        }

        this.peerConnections[id]
          .setRemoteDescription(offer)
          .then(() => this.getUserMediaCommonFunctionCall(id))
          .then(() => {
            if (!this.peerConnections[id].localDescription || this.peerConnections[id].localDescription == null) {
              return this.peerConnections[id].createAnswer();
            }
            throw 'answer created already';
          })
          .then((answer: RTCSessionDescriptionInit) => this.peerConnections[id].setLocalDescription(answer))
          .then(() => {
            console.log('sending Answer');
            this.socket.sendAnswer(id, this.peerConnections[id].localDescription);
          })
          .catch((err) => {
            console.error('err=>', err);
          });


        this.peerConnections[id].ontrack = (event: RTCTrackEvent) => {
          console.error("ontrack=>", event);

          if (otherVidElement) {
            if (!otherVidElement.srcObject) {
              otherVidElement.srcObject = event.streams[0];
            }

            event.track.onended = (ev) => {
              otherVidElement.src = null!;
              (otherVidElement.srcObject as MediaStream) = null!;
              otherVidElement.style.display = "none";
            };
          } else {
            console.log('othervideo1 html tag not found');
          }
        };

        // log connection state
        this.peerConnections[id].oniceconnectionstatechange = (ev) => {
          if (this.peerConnections[id]) {
            console.log('iceConnectionState=>', this.peerConnections[id].iceConnectionState);
          }
        };

        // onicecandidate listener send candidate
        this.peerConnections[id].onicecandidate = (event: RTCPeerConnectionIceEvent) => this.onicecandidateListener(event, id);

      }, (err) => {
        console.log('err=>', err);
      });

  }

  public answerListen() {
    this.socket.answerListen()
      .pipe(takeWhile(() => this.alive))
      .subscribe((data: any) => {
        const id: string = data.id;
        const answer: RTCSessionDescriptionInit = data.answer;

        if (!this.peerConnections[id] || this.peerConnections[id] == null) {
          return;
        }

        this.peerConnections[id].setRemoteDescription(answer)
          .then(() => {
            console.log('got answer and remote description set');
          }).catch((err) => {
            console.error('err=>', err);
          });

      }, (err) => {
        console.error('err=>', err);
      });
  }

  public candidateListen() {
    this.socket.candidateListen()
      .pipe(takeWhile(() => this.alive))
      .subscribe((data) => {
        try {
          const id: string = data.id;
          const candidate: RTCIceCandidate = new RTCIceCandidate(data.candidate);

          if (!this.peerConnections[id] || this.peerConnections[id] == null) {
            this.peerConnections[id] = new RTCPeerConnection(this.connectionConfig);
          }

          this.peerConnections[id].addIceCandidate(candidate)
            .then(() => {
              console.log('addIceCandidate success');
            }).catch((err) => {
              console.error('addIceCandidate=>', err);
            });
        } catch (err) {
          console.error('icecandidate err');
        }

      }, (err) => {
        console.error('err=>', err);
      });
  }

  public onicecandidateListener(event: RTCPeerConnectionIceEvent, id: string) {
    this.socket.sendCandidate(id, event.candidate!);
  }

  public disconnectPeer() {
    this.socket.disconnectPeer()
      .pipe(takeWhile(() => this.alive))
      .subscribe((data) => {
        const id = data;
        if (this.peerConnections[id]) {
          this.peerConnections[id].close();
          delete this.peerConnections[id];
          console.log('peerConnections=>', this.peerConnections);

          this.idList = this.idList.filter((idVal) => idVal !== id);
          // remove element
          if (document.getElementById(id) && document.getElementById(id)!.parentElement) {
            const slideParent: HTMLElement = (document.getElementById(id)!.parentElement)!;
            slideParent.remove();
            console.log('slideParent removed');
          } else {
            console.error('slideParent not found');
          }

        }
      }, (err) => {
        console.error('err=>', err);
      });
  }

  /**
    * PRIORITY 2 functions
  */

  public toggleMic() {
    this.micFlag = !this.micFlag;
    this.getStream().then(() => {
      console.log('mic toggle');
    }).catch((err) => {
      console.error('mic toggle err=>', err);
    });
  }

  public toggleCam() {
    this.camFlag = !this.camFlag;
    this.getStream().then(() => {
      console.log('cam toggle');
    }).catch((err) => {
      console.error('cam toggle err=>', err);
    });
  }

  public reverseCam() {
    this.camSide = (this.camSide === 'user') ? 'environment' : 'user';
    this.getStream().then(() => {
      console.log('cam reverse');
    }).catch((err) => {
      console.error('cam reverse err=>', err);
    });
  }


  // MAIN FUNCTION
  public getStream(stopStreamFlag: boolean = true): Promise<boolean> {
    return new Promise((resolve, reject) => {
      if (stopStreamFlag) {
        this.stopUserStream();
      }

      this.getUserMediaCommonFunctionCall('')
        .then(() => {
          console.log('success');
          resolve(true);
        }).catch((err) => {
          reject(err);
        });
    });
  }

  /**
   * TESTING NEW FUNCTIONS
  */

  public async getUserMediaCommonFunctionCall(id: string) {
    try {
      // STEP 1 - GET NEW FEED
      const stream = await navigator.mediaDevices.getUserMedia(this.getMediaConstaint());
      // STEP 2 - SET LOCAL STREAM
      this.localStream = stream;
      // STEP 3 - SET USER VIDEO
      this.userVideo.srcObject = this.localStream;
      // STEP 4 - SEND TO PEERS
      this.updatePeerConnectionTracks((id) ? [id] : Object.keys(this.peerConnections));
    } catch (err) {
      if (!this.camFlag && !this.micFlag) {
        this.stopUserStream();
        this.stopRemoteStream();
      } else {
        console.error(err);
      }
    }
  }

  public updatePeerConnectionTracks(idList: string[]) {
    _.forEach(idList, async (id) => {
      _.forEach(this.localStream.getTracks(), async (track) => {
        const senderList: RTCRtpSender[] = this.peerConnections[id].getSenders();
        const sender = senderList.find((sender) => sender.track && sender.track.kind === track.kind);
        if (sender && sender.track) {
          await sender.replaceTrack(track);
        } else {
          this.peerConnections[id].addTrack(track, this.localStream);
        }
      })
    })
  }

  public stopUserStream(): void {
    // STOP LOCAL STREAM
    _.forEach(this.localStream?.getTracks(), (track: MediaStreamTrack) => track.stop());
    // STOP USER VIDEO
    if (this.userVideo) {
      if (typeof this.userVideo.srcObject === 'object') {
        const stream = this.userVideo.srcObject as MediaStream;
        _.forEach(stream?.getTracks(), (track) => {
          track.enabled = false;
          track.stop();
        });
        this.userVideo.srcObject = null;
      } else {
        this.userVideo.src = '';
      }
    }
  }

  public stopRemoteStream() {
    _.forEach(Object.keys(this.peerConnections), (id) => {
      _.forEach(this.peerConnections[id].getSenders(), (sender) => {
        if (sender.track) {
          sender.track.enabled = false;
          sender.track.stop();
        }
      })
    })
  }

  // stop peer connections
  public stopOtherStreams(): void {
    const otherVideoList: HTMLCollectionOf<HTMLMediaElement> = document.getElementsByClassName("other-user-feed") as HTMLCollectionOf<HTMLMediaElement>;
    if (otherVideoList.length > 0) {
      for (let i = 0; i < otherVideoList.length; i++) {
        const otherVideo: HTMLMediaElement = otherVideoList[i];
        otherVideo.pause();
        const stream = (otherVideo.srcObject as MediaStream);
        if (stream) {
          stream.getTracks().forEach((track: MediaStreamTrack) => track.stop());
        }
      }
    }
  }

  /**
    * RESET FUNCTIONS
  */

  // called only on room exit
  public haltAllServices() {
    this.stopUserStream();
    this.stopRemoteStream();
    this.stopOtherStreams();
    Object.keys(this.peerConnections).forEach((id: string) => {
      this.peerConnections[id].close();
      delete this.peerConnections[id];
    });
  }



  /**
    * PRIORITY 3 FUNCTIONS
  */

  public getMediaConstaint(): MediaStreamConstraints {
    const videoConstraints = this.camFlag ? {
      deviceId: (this.videoSource) ? this.videoSource : undefined,
      facingMode: this.camSide,
      height: { min: 144, max: 360, ideal: 360 },
      frameRate: { ideal: 10, min: 5 },
      noiseSuppression: true,
    } : false;

    const audioConstraints = this.micFlag ? {
      deviceId: (this.audioSource) ? this.audioSource : undefined,
      echoCancellation: true
    } : false;

    const constraints: MediaStreamConstraints = {
      video: videoConstraints,
      audio: audioConstraints,
    };

    return constraints as MediaStreamConstraints;
  }

  public createNewElementPromise(id: string): Promise<HTMLMediaElement> {
    return new Promise((resolve, reject) => {

      // set observer
      const observer = new MutationObserver((mutationList, observer) => {
        for (const mutation of mutationList) {
          if (mutation.type === "childList") {
            const element: HTMLMediaElement = (document.getElementById(id) as HTMLMediaElement);
            if (element) {
              element.muted = false;
              element.autoplay = true;
              resolve(element);
              observer.disconnect();
              console.log("observer disconnected successfully");
              return;
            }
          }
        }
      });
      observer.observe(document.getElementById("other-user-feed-parent")!, { attributes: false, childList: true, subtree: false });


      // update idList
      if (this.idList.indexOf(id) === -1) {
        this.idList.push(id);
        // console.log('idList=>', this.idList);
        this.detect();
      }

    });
  }

  public trackById(index: number, item: string) {
    return item;
  }

  public detect() {
    try {
      this.cdr.markForCheck();
      this.cdr.detectChanges();
    } catch (err) { }
  }

  public togglePanel() {
    this.showFlag = !this.showFlag;
  }


  /**
   * VIDEO EVENT HANDLERS
  */

  public getInitials(name: string) {
    return name.match(/(\b\S)?/g)!.join("");
  }

}


export interface peerConnectionInterface {
  [key: string]: RTCPeerConnection;
}
