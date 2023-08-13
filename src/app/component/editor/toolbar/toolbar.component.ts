import { TOOLTYPE } from 'src/app/shared/enum/common.enum';
import { Component, EventEmitter, Output, inject } from '@angular/core';
import { CommonService } from 'src/app/shared/service/common.service';

@Component({
  selector: 'app-toolbar',
  templateUrl: './toolbar.component.html',
  styleUrls: ['./toolbar.component.scss']
})
export class ToolbarComponent {

  @Output() emitEvent = new EventEmitter<{ type: TOOLTYPE, payload: any }>();

  public commonService = inject(CommonService);
  public darkMode: boolean = false;

  constructor() { }

  public ngAfterViewInit(): void {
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
      console.error("wrong file type selected");
      return;
    }
    this.parseJsonFile(file).then((data) => {
      this.emitEvent.emit({ type: TOOLTYPE.OPEN, payload: data });
    }).catch((err) => {
      console.error(err);
    })
  }
  public saveBtnClick() {
    this.emitEvent.emit({ type: TOOLTYPE.SAVE, payload: null });
  }



  public zoomInBtnClick() { }
  public zoomOriginalBtnClick() { }
  public zoomOutBtnClick() { }
  public fitContentBtnClick() { }



  public cutBtnClick() { }
  public copyBtnClick() { }
  public pasteBtnClick() { }
  public deleteBtnClick() { }



  public undoBtnClick() {
    this.emitEvent.emit({ type: TOOLTYPE.UNDO, payload: null });
  }
  public redoBtnClick() {
    this.emitEvent.emit({ type: TOOLTYPE.REDO, payload: null });
  }



  public runLayoutBtnClick() { }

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


}
