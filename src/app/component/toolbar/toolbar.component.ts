import { TOOLTYPE } from 'src/app/shared/enum/common.enum';
import { Component, EventEmitter, Output } from '@angular/core';

@Component({
  selector: 'app-toolbar',
  templateUrl: './toolbar.component.html',
  styleUrls: ['./toolbar.component.scss']
})
export class ToolbarComponent {

  @Output() emitEvent = new EventEmitter<{ type: TOOLTYPE, payload: any }>();

  constructor() { }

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



  public undoBtnClick() { }
  public redoBtnClick() { }



  public runLayoutBtnClick() { }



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
