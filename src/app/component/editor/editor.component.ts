import { Component } from '@angular/core';

@Component({
  selector: 'app-editor',
  templateUrl: './editor.component.html',
  styleUrls: ['./editor.component.scss']
})
export class EditorComponent {

  public loading: boolean = false;

  constructor() { }

  public setloading(loading: boolean) {
    this.loading = loading;
  }


}
