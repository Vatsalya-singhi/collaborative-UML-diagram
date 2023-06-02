import { Component } from '@angular/core';
import { UMLElementDimension } from 'src/app/shared/enum/common.enum';
import { UMLDiagram, UMLElement } from 'src/app/shared/model/common.model';

@Component({
  selector: 'app-content',
  templateUrl: './content.component.html',
  styleUrls: ['./content.component.scss']
})
export class ContentComponent {

  public umlDiagram: UMLDiagram;

  // TEST VARS
  public selectedShape: any = null;

  public isDragging: boolean = false;
  public dragStartX: number = 0;
  public dragStartY: number = 0;

  constructor() {
    this.umlDiagram = new UMLDiagram();
  }

  /**
   * LIFECYCLE FUNCTIONS
  */

  public ngOnInit(): void { }

  public ngOnDestroy(): void { }

  /**
   * PUBLIC FUNCTIONS
  */

  public onMouseDown(event: MouseEvent) {
    const mouseX = event.offsetX
    const mouseY = event.offsetY

    const shape = this.umlDiagram.elements.find((s) => {
      return mouseX >= s.x && mouseX <= s.x + s.width && mouseY >= s.y && mouseY <= s.y + s.height
    });

    if (!shape) {
      this.createShape(mouseX, mouseY);
    } else {
      this.selectShape(shape);
      this.isDragging = true;
      this.dragStartX = mouseX;
      this.dragStartY = mouseY;
    }
  }

  public onMouseMove(event: MouseEvent) {
    // console.log("onMouseMove=>", event.clientX, event.clientY);
  }

  public onMouseUp(event: MouseEvent) {
    // console.log("onMouseUp=>", event.clientX, event.clientY);
  }


  /**
   * HELPER FUNCTIONS
  */


  public createShape(mouseX: number, mouseY: number) {
    const newShape: UMLElement = new UMLElement({
      x: mouseX - (UMLElementDimension.WIDTH / 2),
      y: mouseY - (UMLElementDimension.HEIGHT / 2),
    });
    this.umlDiagram.elements.push(newShape);
  }

  public selectShape(shape: UMLElement) {

  }

}
