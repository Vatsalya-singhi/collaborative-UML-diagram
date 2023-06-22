import { Component, Inject } from '@angular/core';
import { DOCUMENT } from '@angular/common';

@Component({
  selector: 'app-header',
  templateUrl: './header.component.html',
  styleUrls: ['./header.component.scss']
})
export class HeaderComponent {

  constructor(@Inject(DOCUMENT) private document: Document) { }

  public async toggleFullScreen() {
    if (!document.fullscreen) {
      await this.document.documentElement.requestFullscreen();
    } else {
      await document.exitFullscreen();
    }
  }


}
