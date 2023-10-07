import { Component, ViewChild, inject } from '@angular/core';
import { ContentComponent } from './content/content.component';
import { TOOLTYPE } from 'src/app/shared/enum/common.enum';
import { CallPanelComponent } from './call-panel/call-panel.component';
import { DialogService } from 'src/app/shared/component/dialog';
import { Router } from '@angular/router';
import { SocketService } from 'src/app/shared/service/socket.service';
import { CommonService } from 'src/app/shared/service/common.service';
import { HeaderComponent } from './header/header.component';
import { finalize } from 'rxjs';

@Component({
  selector: 'app-editor',
  templateUrl: './editor.component.html',
  styleUrls: ['./editor.component.scss']
})
export class EditorComponent {

  @ViewChild(HeaderComponent, { static: false }) public headerComponent: HeaderComponent;
  @ViewChild(ContentComponent, { static: false }) public contentComponent: ContentComponent;
  @ViewChild(CallPanelComponent, { static: false }) public callPanelComponent: CallPanelComponent;

  public loading: boolean = false;
  public dialog: DialogService = inject(DialogService);
  public socket: SocketService = inject(SocketService);
  public commonService: CommonService = inject(CommonService);
  public router: Router = inject(Router);


  constructor() { }


  public ngAfterViewInit(): void {
    setTimeout(() => {
      const launchRoomData = localStorage.getItem("launch-room");
      if (launchRoomData) {
        this.contentComponent.launchRoomFunc(launchRoomData);
        localStorage.removeItem("launch-room");
      }

      this.headerComponent.projectName = this.contentComponent.umlDiagram.name;
    });
  }

  public setloading(loading: boolean) {
    this.loading = loading;
  }

  public leaveRoomEvent() {
    const dialogRef = this.dialog.show({
      type: 'confirm',
      header: "Alert",
      text: `Do you want to leave this room ?`,
      templateContext: {
        buttons: [
          {
            text: 'No',
            cssClass: 'primary',
            value: false,
            handler: () => false
          }, {
            text: 'Yes',
            cssClass: 'primary',
            value: true,
            handler: () => true
          }
        ],
      }
    });

    const subscription = dialogRef.onDidDismiss()
      .pipe(finalize(() => { subscription.unsubscribe() }))
      .subscribe(async (response: { result: any }) => {
        // handle false and null case
        if (!response.result) return;

        // stop streaming
        try {
          await this.callPanelComponent.haltAllServices();
        } catch (err) {
          console.log("haltAllServices error occured! ");
        }
        // socket service call
        this.socket.leaveRoom();
        // common service yjs call
        this.commonService.disconnectProvider();
        // redirect to home
        // this.router.navigate([`/home`]);
        this.router.navigateByUrl('master/(secondary:home)');
      });
  }

  public editProjectNameEvent() {
    let dialogref = this.dialog.show({
      type: 'prompt',
      header: 'Update Project Name',
      text: 'Enter Project Name.',
    });

    const subscription = dialogref.onDidDismiss()
      .pipe(finalize(() => { subscription.unsubscribe() }))
      .subscribe((data: { result: any }) => {
        if (data?.result === null) return; // close btn clicked

        const value = (data?.result as string) ?? null;

        if (!value) return;

        this.headerComponent.projectName = value;
        this.contentComponent.umlDiagram.name = value;
        this.contentComponent.pushUMLDiagram();
      });

  }


  public onEventEmit(event: { type: TOOLTYPE, payload: any }) {
    switch (event.type) {
      case TOOLTYPE.NEW:
        this.contentComponent.newBtnClick();
        break;
      case TOOLTYPE.OPEN:
        this.contentComponent.openBtnClick(event.payload);
        break;
      case TOOLTYPE.SAVE:
        this.contentComponent.saveBtnClick();
        break;
      case TOOLTYPE.UNDO: // PENDING
        this.contentComponent.undoBtnClick();
        break;
      case TOOLTYPE.REDO: // PENDING
        this.contentComponent.redoBtnClick();
        break;
      case TOOLTYPE.CUT:
        this.contentComponent.cutBtnClick();
        break;
      case TOOLTYPE.COPY:
        this.contentComponent.copyBtnClick();
        break;
      case TOOLTYPE.PASTE:
        this.contentComponent.pasteBtnClick();
        break;
      case TOOLTYPE.DELETE:
        this.contentComponent.deleteBtnClick();
        break;
      case TOOLTYPE.CALLPANEL:
        this.callPanelComponent.togglePanel();
        break;
      case TOOLTYPE.FIREBASE:
        this.contentComponent.saveToFirebase();
        break;
      case TOOLTYPE.SETTINGPANEL:
        this.contentComponent.togglePartipantModalBtn.nativeElement.click();
        break;


    }
  }

}
