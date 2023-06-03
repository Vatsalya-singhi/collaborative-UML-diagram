import { Component, HostListener } from '@angular/core';
import { UMLElementDimension } from 'src/app/shared/enum/common.enum';
import { UMLDiagram, UMLElement } from 'src/app/shared/model/common.model';

import * as _ from "lodash";

@Component({
  selector: 'app-content',
  templateUrl: './content.component.html',
  styleUrls: ['./content.component.scss']
})
export class ContentComponent {

  public umlDiagram: UMLDiagram;

  // TEST VARS
  public mouseDown: { mouseX: number, mouseY: number } = null as any;
  public mouseMove: { mouseX: number, mouseY: number } = null as any;
  public mouseUp: { mouseX: number, mouseY: number } = null as any;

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

  @HostListener('document:keydown.escape', ['$event'])
  public onKeydownHandler(event: KeyboardEvent) {
    if (event.key == "Escape") {
      this.unselectAllElement();
    }
  }

  /**
   * PUBLIC FUNCTIONS
  */

  public onMouseDown(event: MouseEvent) {
    const mouseX: number = event.offsetX
    const mouseY: number = event.offsetY
    this.mouseDown = { mouseX, mouseY }
  }

  public onMouseMove(event: MouseEvent) {
    const mouseX: number = event.offsetX
    const mouseY: number = event.offsetY
    // check only if mousedown has x and y values else its regular mouse movement
    if (this.mouseDown != null) {
      this.mouseMove = { mouseX, mouseY }
    }
  }

  public onMouseUp(event: MouseEvent) {
    const mouseX: number = event.offsetX
    const mouseY: number = event.offsetY
    const ctrlPressed: boolean = event.ctrlKey
    this.mouseUp = { mouseX, mouseY }

    // simple mouse click
    if (_.isEqual(this.mouseDown, this.mouseUp)) {
      console.log("SIMPLE CLICK");
      // check if an element has been clicked
      const elementClicked = this.elementClickChecker(ctrlPressed, mouseX, mouseY);
      // check if any element is currently selected
      const selectElementExist = _.some(this.umlDiagram.elements, (element: UMLElement) => element.selected == true)

      if (!elementClicked) {
        if (selectElementExist) {
          this.unselectAllElement()
        } else {
          this.createShape(mouseX, mouseY)
        }
      }
    } else {
      console.log("drag");
    }

    // reset values
    this.isDragging = false
    this.mouseDown = null as any
    this.mouseMove = null as any
    this.mouseUp = null as any
  }

  /**
   * HELPER FUNCTIONS
  */

  public elementClickChecker(ctrlPressed: boolean, mouseX: number, mouseY: number) {

    let clickFlag = false;

    _.forEach(this.umlDiagram.elements, (element: UMLElement) => {
      const elementClicked = (mouseX >= element.x
        && mouseX <= element.x + element.width
        && mouseY >= element.y
        && mouseY <= element.y + element.height);

      // confirms an element has been clicked
      if (elementClicked) {
        clickFlag = true
      }

      if (ctrlPressed) {
        if (elementClicked) {
          // toggle clicked element
          element.selected = !element.selected
        }
      } else {
        if (elementClicked) {
          // toggle clicked element
          element.selected = !element.selected
        } else {
          // unselect other elements
          element.selected = false
        }
      }

    });

    return clickFlag;
  }


  public unselectAllElement() {
    _.map(this.umlDiagram.elements, (element: UMLElement) => {
      element.selected = false;
    })
  }

  public createShape(mouseX: number, mouseY: number) {
    const newShape: UMLElement = new UMLElement({
      x: mouseX - (UMLElementDimension.WIDTH / 2),
      y: mouseY - (UMLElementDimension.HEIGHT / 2),
    });
    this.umlDiagram.elements.push(newShape);
  }

}
