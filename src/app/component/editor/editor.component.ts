import { Component, ViewChild } from '@angular/core';
import { ContentComponent } from './content/content.component';
import { TOOLTYPE } from 'src/app/shared/enum/common.enum';

@Component({
  selector: 'app-editor',
  templateUrl: './editor.component.html',
  styleUrls: ['./editor.component.scss']
})
export class EditorComponent {

  @ViewChild(ContentComponent, { static: false }) public contentComponent: ContentComponent;

  public loading: boolean = false;

  constructor() { }

  public setloading(loading: boolean) {
    this.loading = loading;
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
    }
  }

}
