import { THEME, TOOLTYPE } from 'src/app/shared/enum/common.enum';
import { Component, EventEmitter, Output, inject } from '@angular/core';
import { CommonService } from 'src/app/shared/service/common.service';
import * as _ from 'lodash';
import { UMLElement } from 'src/app/shared/model/common.model';
import { ToastService } from 'src/app/shared/component/toast';
import { SocketService } from 'src/app/shared/service/socket.service';
@Component({
  selector: 'app-toolbar',
  templateUrl: './toolbar.component.html',
  styleUrls: ['./toolbar.component.scss']
})
export class ToolbarComponent {

  @Output() emitEvent = new EventEmitter<{ type: TOOLTYPE, payload: any }>();

  public commonService = inject(CommonService);
  public toastService = inject(ToastService);
  public socketService = inject(SocketService);
  public darkMode: boolean = false;

  constructor() { }

  public ngOnInit(): void {
    this.cutCopyEventListener();

    const defaultTheme = localStorage.getItem('theme') ?? THEME.LIGHT;
    this.darkMode = (defaultTheme === THEME.LIGHT) ? false : true;

    const btnDarkMode = document.querySelector('.btn-dark-mode') as HTMLElement;
    const btnDarkModeSlider = document.querySelector('.btn-dark-mode-slider') as HTMLElement;
    // initial set up
    if (this.darkMode) {
      document.body.classList.remove("light");
      document.body.classList.add("dark");
      btnDarkMode.style.cssText = "background-color: #000; justify-content: flex-end; transition: 1s;";
      btnDarkModeSlider.textContent = '🌛';
    } else {
      document.body.classList.remove("dark");
      document.body.classList.add("light");
      btnDarkMode.style.cssText = "background-color: #CCC; justify-content: flex-start; transition: 1s;";
      btnDarkModeSlider.textContent = '🌞';
    }

  }



  public newBtnClick() {
    this.emitEvent.emit({ type: TOOLTYPE.NEW, payload: null });
  }
  public openBtnClick(event: any) {
    let file = event.target.files[0] as File;
    if (file.type != "application/json") {
      this.toastService.show({
        type: 'error',
        text: 'Invalid File selected'
      })
      return;
    }
    this.parseJsonFile(file).then((data) => {
      this.emitEvent.emit({ type: TOOLTYPE.OPEN, payload: data });
    }).catch((err) => {
      this.toastService.show({
        type: 'error',
        text: 'Error occured'
      })
    })
  }
  public saveBtnClick() {
    this.emitEvent.emit({ type: TOOLTYPE.SAVE, payload: null });
  }



  // public zoomInBtnClick() { }
  // public zoomOriginalBtnClick() { }
  // public zoomOutBtnClick() { }
  // public fitContentBtnClick() { }



  public cutBtnClick() {
    this.emitEvent.emit({ type: TOOLTYPE.CUT, payload: null });
  }
  public copyBtnClick() {
    this.emitEvent.emit({ type: TOOLTYPE.COPY, payload: null });
  }
  public pasteBtnClick() {
    this.emitEvent.emit({ type: TOOLTYPE.PASTE, payload: null });
  }
  public deleteBtnClick() {
    this.emitEvent.emit({ type: TOOLTYPE.DELETE, payload: null });
  }



  public undoBtnClick() {
    this.emitEvent.emit({ type: TOOLTYPE.UNDO, payload: null });
  }
  public redoBtnClick() {
    this.emitEvent.emit({ type: TOOLTYPE.REDO, payload: null });
  }



  // public runLayoutBtnClick() { }

  public toggleDarkMode() {

    const btnDarkMode = document.querySelector('.btn-dark-mode') as HTMLElement;
    const btnDarkModeSlider = document.querySelector('.btn-dark-mode-slider') as HTMLElement;

    if (this.darkMode) {
      document.body.classList.remove("dark");
      document.body.classList.add("light");
      btnDarkMode.style.cssText = "background-color: #CCC; justify-content: flex-start; transition: 1s;";
      btnDarkModeSlider.textContent = '🌞';
    } else {
      document.body.classList.remove("light");
      document.body.classList.add("dark");
      btnDarkMode.style.cssText = "background-color: #000; justify-content: flex-end; transition: 1s;";
      btnDarkModeSlider.textContent = '🌛';
    }

    this.darkMode = !this.darkMode;

    localStorage.setItem('theme', this.darkMode ? THEME.DARK : THEME.LIGHT);
  }

  public shareRoom() {
    const { room, password } = this.socketService.configuration;
    if (room && password) {
      this.copyToClipboard(`Hi, find you invite here ! Room details are as below - Room name: ${room} and password: ${password}`);
    }
  }

  public toggleCallPanel() {
    this.emitEvent.emit({ type: TOOLTYPE.CALLPANEL, payload: null });
  }

  public toggleSettingPanel() {
    this.emitEvent.emit({ type: TOOLTYPE.SETTINGPANEL, payload: null });
  }

  public saveToFirebase() {
    this.emitEvent.emit({ type: TOOLTYPE.FIREBASE, payload: null });
  }


  /**
   * HELPER FUNCTIONS
  */

  public async parseJsonFile(file: File) {
    return new Promise((resolve, reject) => {
      const fileReader = new FileReader()
      fileReader.onload = (event: ProgressEvent<FileReader>) => resolve(JSON.parse(event?.target?.result as string))
      fileReader.onerror = (error: ProgressEvent<FileReader>) => reject(error)
      fileReader.readAsText(file);
    })
  }

  public cutCopyEventListener() {
    _.forEach(['cut', 'copy'], (e) => {
      document.addEventListener(e as any, (e: ClipboardEvent) => {
        e.preventDefault();
        const data = (e.target as any).defaultValue || null;
        if (!data) {
          this.commonService.pasteContent = [];
          return;
        }
        try {
          const jsonObject: any[] = JSON.parse(data);
          const index = _.findIndex((jsonObject), (obj: any) => {
            let condition = _.isEqual(JSON.stringify(obj), JSON.stringify(new UMLElement(obj)));
            return condition ? false : true;
          });
          // to be used in content for paste
          this.commonService.pasteContent = (index === -1) ? _.map(jsonObject, j => new UMLElement(j)) : [];
        } catch (err) {
          // json parse error handle
          this.commonService.pasteContent = [];
        }
      });
    })
  }


  public copyToClipboard(value: string): void {
    navigator.clipboard.writeText(value)
      .then(() => {
        this.toastService.show({
          text: 'Room Details Copied!',
          type: 'info',
        });
      })
      .catch((error) => {
        this.toastService.show({
          text: 'Error could not copy to Clipboard!',
          type: "error",
        });
      });
  }

}
