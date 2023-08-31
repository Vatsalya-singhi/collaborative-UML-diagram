import { Component, EventEmitter, Inject, Input, Output } from '@angular/core';
import { DOCUMENT } from '@angular/common';

@Component({
  selector: 'app-header',
  templateUrl: './header.component.html',
  styleUrls: ['./header.component.scss']
})
export class HeaderComponent {

  @Input() loading: boolean = false;
  @Output() leaveRoomEvent = new EventEmitter<any>();

  constructor(@Inject(DOCUMENT) private document: Document) { }

  public async toggleFullScreen() {
    if (!this.isDocumentInFullScreenMode()) {
      await this.document.documentElement.requestFullscreen();
    } else {
      await document.exitFullscreen();
    }
  }

  public isDocumentInFullScreenMode() {
    return document.fullscreenElement !== null;
  }

  public leaveRoom() {
    this.leaveRoomEvent.emit();
  }

}
