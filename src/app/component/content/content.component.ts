import { Component } from '@angular/core';

@Component({
  selector: 'app-content',
  templateUrl: './content.component.html',
  styleUrls: ['./content.component.scss']
})
export class ContentComponent {


  constructor() {

  }

  /**
   * LIFECYCLE FUNCTIONS
  */

  public ngOnInit(): void {

  }

  public ngOnDestroy(): void {

  }

  /**
   * PUBLIC FUNCTIONS
  */

  public onClick(event: MouseEvent) {
    console.log("onclick=>", event);
  }


  /**
   * HELPER FUNCTIONS
  */

}
