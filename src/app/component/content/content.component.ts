import { Component, HostListener } from '@angular/core';
import { CommonValues, UMLElementDimension, UMLElementType } from 'src/app/shared/enum/common.enum';
import { UMLDiagram, UMLElement } from 'src/app/shared/model/common.model';
import * as _ from "lodash";

@Component({
  selector: 'app-content',
  templateUrl: './content.component.html',
  styleUrls: ['./content.component.scss']
})
export class ContentComponent {

  public umlDiagram: UMLDiagram;

  public mouseDown: { mouseX: number, mouseY: number } = null as any;
  public mouseMove: { mouseX: number, mouseY: number } = null as any;
  public mouseUp: { mouseX: number, mouseY: number } = null as any;
  public isDragging: boolean = false;

  // TEST VARS
  public ignoreMouseClick: boolean = false;

  public selectedList: UMLElement[] = [] as any;

  constructor() {
    this.umlDiagram = new UMLDiagram();
  }

  /**
   * LIFECYCLE FUNCTIONS
  */

  public ngOnInit(): void {
    // const svgElement = document.getElementById("svg");
    // if (svgElement) {
    //   console.log("clientHeight=>", svgElement?.clientHeight);
    //   console.log("clientWidth=>", svgElement?.clientWidth);
    // }
  }

  public ngOnDestroy(): void { }


  /**
   * HOST LISTENERS
  */

  @HostListener('document:keydown.escape', ['$event'])
  public escapeKeyHandler(event: KeyboardEvent) {
    event.preventDefault();
    // unselect all elements
    this.operateAllElement(false);
    // update selectedList
    this.calcSelectedNodeList();
  }

  @HostListener('document:keydown.control.a', ['$event'])
  public ctrlAllHandler(event: KeyboardEvent) {
    event.preventDefault();
    this.operateAllElement(true);
    // update selectedList
    this.calcSelectedNodeList();
  }

  @HostListener('document:keydown.delete', ['$event'])
  public deleteHandler(event: KeyboardEvent) {
    _.remove(this.umlDiagram.elements, (element: UMLElement) => element.selected)
    // update selectedList
    this.calcSelectedNodeList();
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
    // check if mousedown has x and y values else its regular mouse movement
    if (this.mouseDown != null) {
      this.mouseMove = { mouseX, mouseY }

      // check if mousedown is inside one of the selected elements
      if (!this.isDragging) {
        const onSelectElementClickFlag = _.some(this.umlDiagram.elements, (element: UMLElement) => {
          const condition1 = element.selected == true;
          const condition2 = (this.mouseDown.mouseX >= element.x &&
            this.mouseDown.mouseX <= element.x + element.width &&
            this.mouseDown.mouseY >= element.y &&
            this.mouseDown.mouseY <= element.y + element.height)
          return condition1 && condition2;
        })
        if (onSelectElementClickFlag) {
          this.isDragging = true;
        }
      }

      if (this.isDragging) {
        // ON DRAG EVENT update x and y coordinates of selected elements
        _.forEach(this.umlDiagram.elements, (element: UMLElement) => {
          if (element.selected) {
            const deltaX = this.mouseMove.mouseX - this.mouseDown.mouseX
            const deltaY = this.mouseMove.mouseY - this.mouseDown.mouseY
            element.x += deltaX
            element.y += deltaY
          }
        })

        this.mouseDown.mouseX = this.mouseMove.mouseX;
        this.mouseDown.mouseY = this.mouseMove.mouseY;
      }
    } else {
      // regular mouse move so ignore
    }
  }

  public onMouseUp(event: MouseEvent) {

    const mouseX: number = event.offsetX
    const mouseY: number = event.offsetY
    const ctrlPressed: boolean = event.ctrlKey
    this.mouseUp = { mouseX, mouseY }

    // element drag case
    if (this.isDragging) {
      // console.log('drag called on mouse up')
      _.forEach(this.umlDiagram.elements, (element: UMLElement) => {
        const deltaX = this.mouseUp.mouseX - this.mouseMove.mouseX
        const deltaY = this.mouseUp.mouseY - this.mouseMove.mouseY
        if (element.selected) {
          element.x += deltaX
          element.y += deltaY
        }
      })
    } else {
      // ignore if mouse click is on toggle, add, remove buttons
      if (!this.ignoreMouseClick) {
        // simple mouse click
        if (_.isEqual(this.mouseDown, this.mouseUp)) {
          // SIMPLE CLICK - check if an element has been clicked
          const elementClicked = this.elementClickChecker(ctrlPressed, mouseX, mouseY)
          if (!elementClicked) {
            this.createShape(mouseX, mouseY)
          }
        } else {
          // HIGHLIGHT - select elements under the hightlight
          this.selectOnHighlight()
        }
      } else {
        // console.log("mouse click on toggle/add/remove buttons");
      }

      // update selectedList
      this.calcSelectedNodeList();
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

  public selectOnHighlight() {
    _.forEach(this.umlDiagram.elements, (element: UMLElement) => {
      const lowX = (this.mouseDown.mouseX > this.mouseUp.mouseX) ? this.mouseUp.mouseX : this.mouseDown.mouseX
      const highX = (this.mouseDown.mouseX > this.mouseUp.mouseX) ? this.mouseDown.mouseX : this.mouseUp.mouseX
      const lowY = (this.mouseDown.mouseY > this.mouseUp.mouseY) ? this.mouseUp.mouseY : this.mouseDown.mouseY
      const highY = (this.mouseDown.mouseY > this.mouseUp.mouseY) ? this.mouseDown.mouseY : this.mouseUp.mouseY
      const condition = (lowX <= element.x && element.x <= highX && lowY <= element.y && element.y <= highY)
      element.selected = condition ? true : false;
    })
  }

  public operateAllElement(selectValue: boolean) {
    _.forEach(this.umlDiagram.elements, (element: UMLElement) => {
      element.selected = selectValue;
      element.showNodeNameInput = false;
      element.showPropertyInput = false;
    })
  }

  public createShape(mouseX: number, mouseY: number) {
    const newShape: UMLElement = new UMLElement({
      x: mouseX - (UMLElementDimension.WIDTH / 2),
      y: mouseY - (UMLElementDimension.HEIGHT / 2),
      properties: ["name", "address", "email", "userId", "password", "loginState"],
      methods: ["verifyLogin()"],
    });
    this.umlDiagram.elements.push(newShape);
  }


  public calcSelectedNodeList() {
    this.selectedList = _.filter(this.umlDiagram.elements, (element: UMLElement) => element.selected);
  }


  public toggleInterface(item: UMLElement) {
    const index = _.findIndex(this.umlDiagram.elements, (element: UMLElement) => element.id === item.id);
    if (this.umlDiagram.elements[index].type == UMLElementType.CLASS
      || this.umlDiagram.elements[index].type == UMLElementType.ABSTRACT) {
      this.umlDiagram.elements[index].type = UMLElementType.INTERFACE;
    }
    else {
      this.umlDiagram.elements[index].type = UMLElementType.CLASS;
    }
  }

  public toggleAbstract(item: UMLElement) {
    const index = _.findIndex(this.umlDiagram.elements, (element: UMLElement) => element.id === item.id);
    if (this.umlDiagram.elements[index].type == UMLElementType.CLASS
      || this.umlDiagram.elements[index].type == UMLElementType.INTERFACE) {
      this.umlDiagram.elements[index].type = UMLElementType.ABSTRACT;
    } else {
      this.umlDiagram.elements[index].type = UMLElementType.CLASS;
    }
  }




  public blueHighlightCSS() {
    if (this.mouseDown === null || this.mouseMove === null) {
      return ``;
    }
    const translateProp = `translateX(${this.mouseDown.mouseX}px) translateY(${this.mouseDown.mouseY}px)`;
    const scaleXProp = (this.mouseDown.mouseX <= this.mouseMove.mouseX) ? 1 : -1;
    const scaleYProp = (this.mouseDown.mouseY <= this.mouseMove.mouseY) ? 1 : -1;
    const scaleProp = `scale(${scaleXProp}, ${scaleYProp})`;
    return `${translateProp} ${scaleProp} `;
  }

  public calculatePropertyTransform(item: UMLElement, pi: number, overridetranslateX: number = null as any) {
    return `translate(${overridetranslateX ?? 25} ${item.propertyBodyYCoordinate + (CommonValues.ROW_HEIGHT * pi)})`;
  }

  public calculateMethodTransform(item: UMLElement, mi: number, overridetranslateX: number = null as any) {
    return `translate(${overridetranslateX ?? 25} ${item.methodBodyYCoordinate + (CommonValues.ROW_HEIGHT * mi)})`;
  }

  public setIgnoreMouseClick(value: boolean) {
    this.ignoreMouseClick = value;
  }

  // selectedNodeOptionsCSS
  public calcInterface(x: number, y: number) {
    return `matrix(1.3221601489757915 0 0 1.3221601489757915 ${x + 15} ${y - 22})`;
  }
  public calcAbstract(x: number, y: number) {
    return `matrix(1.3221601489757915 0 0 1.3221601489757915 ${x + 52} ${y - 22})`;
  }
  // RELATIONSHIPS
  public calcRealization(x: number, y: number) {
    return `matrix(1.3221601489757915 0 0 1.3221601489757915 ${x + 158} ${y + 57})`;
  }

  public calcComposition(x: number, y: number) {
    return `matrix(1.3221601489757915 0 0 1.3221601489757915 ${x + 187} ${y + 22})`;
  }

  public calcAggregation(x: number, y: number) {
    return `matrix(1.3221601489757915 0 0 1.3221601489757915 ${x + 187} ${y - 23})`;
  }

  public calcDependency(x: number, y: number) {
    return `matrix(1.3221601489757915 0 0 1.3221601489757915 ${x + 148} ${y - 58})`;
  }

  public calcInheritance(x: number, y: number) {
    return `matrix(1.3221601489757915 0 0 1.3221601489757915 ${x + 103} ${y - 66})`;
  }

  public calcAssociation(x: number, y: number) {
    return `matrix(1.3221601489757915 0 0 1.3221601489757915 ${x + 64} ${y - 43})`;
  }

  public onRelationBtnClick() {
    // get select element
    // on next mouse click check if it is on a DIFFERENT element
    // if yes create and push new UML relationship
    // if not reset the variables
    // run for loop on relationships and create path between start and end central points
    // on escape key press reset variables
  }


}
