import { Component, ElementRef, EventEmitter, HostListener, Output, ViewChild, inject } from '@angular/core';
import { CommonValues, UMLElementDimension, UMLElementType, UMLRelationshipType } from 'src/app/shared/enum/common.enum';
import { UMLDiagram, UMLElement, UMLRelationship } from 'src/app/shared/model/common.model';
import * as _ from "lodash";
import { AStarService } from 'src/app/shared/path-finder-algo/a-star.service';
import { CommonService } from 'src/app/shared/service/common.service';
import { ContentMenuService } from 'src/app/shared/component/context-menu';
import { SocketService } from 'src/app/shared/service/socket.service';
import { finalize, takeWhile, throttleTime } from 'rxjs';
import { Subject } from 'rxjs'; // ← Add Subject
import { ToastService } from 'src/app/shared/component/toast';
import { Auth } from '@angular/fire/auth';
import { FirestoreService } from 'src/app/shared/service/firestore.service';
import { Timestamp } from '@angular/fire/firestore';

@Component({
  selector: 'app-content',
  templateUrl: './content.component.html',
  styleUrls: ['./content.component.scss']
})
export class ContentComponent {

  @ViewChild('togglePartipantModalBtn', { static: true }) public togglePartipantModalBtn: ElementRef;

  public alive: boolean = true;
  public userList: any[] = [];

  public umlDiagram: UMLDiagram;

  public mouseDown: { mouseX: number, mouseY: number };
  public mouseMove: { mouseX: number, mouseY: number };
  public mouseUp: { mouseX: number, mouseY: number };
  public isDragging: boolean = false;
  // TEST VARS
  public ignoreMouseClick: boolean = false;
  // setting relations
  public UMLRelationshipType = UMLRelationshipType;
  public activeRelationship: UMLRelationshipType;
  @Output() loadingEvent = new EventEmitter<boolean>();

  public contextService: ContentMenuService = inject(ContentMenuService);
  public astar: AStarService = inject(AStarService);
  public commonService: CommonService = inject(CommonService);
  public socket: SocketService = inject(SocketService);
  public toast: ToastService = inject(ToastService);
  public auth: Auth = inject(Auth);
  public firestore: FirestoreService = inject(FirestoreService);

  public viewBox: string = `0 0 100 100`;

  // ADD THIS: Throttled drag update subject
  private dragUpdate$ = new Subject<void>();

  constructor() {
    this.umlDiagram = new UMLDiagram();
    // ADD THIS: Setup throttled drag updates
    this.setupDragUpdates();
  }

  // ADD THIS METHOD: Setup throttled position updates
  private setupDragUpdates(): void {
    this.dragUpdate$
      .pipe(
        throttleTime(100), // Update every 100ms during drag (adjust as needed)
        takeWhile(() => this.alive)
      )
      .subscribe(() => {
        // Use the new granular update method for better performance
        this.commonService.selectedList.forEach(element => {
          this.commonService.updateElementPosition(element.id, element.x, element.y);
        });
      });
  }

  /**
   * LIFECYCLE FUNCTIONS
  */

  public ngOnInit(): void {
    // set Listeners
    this.yjsListener();
    this.startSocketListening();

    const svgElement: HTMLElement = document.getElementById("svg") as HTMLElement;
    if (!svgElement) {
      return;
    }

    const clientHeight = svgElement.clientHeight;
    const clientWidth = svgElement.clientWidth;
    this.astar.setGridDimensions(clientWidth, clientHeight);

    svgElement.addEventListener('resize', () => {
      const svgHeight = svgElement.clientHeight;
      const svgWidth = svgElement.clientWidth;
      this.viewBox = `0 0 ${svgWidth} ${svgHeight}`;
    });
    svgElement.dispatchEvent(new Event('resize'));

  }

  public ngOnDestroy(): void {
    try {
      this.commonService.disconnectProvider();
    } catch (err) {
      console.log("ngOnDestroy Error");
    }

    // ADD THIS: Complete the drag update subject
    this.dragUpdate$.complete();

    this.alive = false;
  }


  /**
   * YJS LISTENERS
  */

  public yjsListener() {
    this.commonService.observeChanges()
      .pipe(takeWhile(() => this.alive))
      .subscribe(({ changes, data }) => {
        this.umlDiagram = data;
      })
  }

  //  called on -> create element, create relationship, delete event
  public pushUMLDiagram() {
    if (!this.canUserEdit()) {
      this.toast.show({ type: "info", text: "User doesn\'t have edit access..", })
      return;
    }

    this.loadingEvent.emit(true);
    this.commonService.setMap(this.umlDiagram)
      .then(() => { })
      .catch((err) => {
        // console.error(err);
      })
      .finally(() => {
        setTimeout(() => {
          this.loadingEvent.emit(false);
        }, 1000);
      });
  }

  /**
   * TOOLBAR FUNCTIONS
  */

  // toolbar set 1
  public newBtnClick() {
    if (!this.canUserEdit()) {
      this.toast.show({ type: "info", text: "User doesn\'t have edit access..", })
      return;
    }
    this.umlDiagram = new UMLDiagram();
    this.pushUMLDiagram();
  }

  public launchRoomFunc(payload: string) {
    this.umlDiagram = new UMLDiagram(JSON.parse(payload));
    this.pushUMLDiagram();
  }

  public openBtnClick(payload: UMLDiagram) {
    if (!this.canUserEdit()) {
      this.toast.show({ type: "info", text: "User doesn\'t have edit access..", })
      return;
    }
    this.umlDiagram = new UMLDiagram(payload);
    this.pushUMLDiagram();
  }

  public saveBtnClick() {
    var dataStr = "data:text/json;charset=utf-8," + encodeURIComponent(JSON.stringify(this.umlDiagram));
    var downloadAnchorNode = document.createElement('a');
    downloadAnchorNode.setAttribute("href", dataStr);
    downloadAnchorNode.setAttribute("download", this.umlDiagram.name + ".json");
    document.body.appendChild(downloadAnchorNode); // required for firefox
    downloadAnchorNode.click();
    downloadAnchorNode.remove();
  }

  // toolbar set 2
  public undoBtnClick() {
    console.log('undo click');
  }

  public redoBtnClick() {
    console.log('redo click');
  }

  // toolbar set 3
  public cutBtnClick() {
    if (this.commonService.selectedList.length === 0) return;
    this.cutCopyMainFunction('cut');
    document.dispatchEvent(new KeyboardEvent('keydown', { 'key': 'delete' })); // remove those elements
  }

  public copyBtnClick() {
    if (this.commonService.selectedList.length === 0) return;
    this.cutCopyMainFunction('copy');
  }

  public cutCopyMainFunction(type: string) {
    const data = JSON.stringify(this.commonService.selectedList);
    const selBox: HTMLTextAreaElement = document.createElement('textarea');
    selBox.style.position = 'fixed';
    selBox.style.left = '0';
    selBox.style.top = '0';
    selBox.style.opacity = '0';
    selBox.textContent = data;
    document.body.appendChild(selBox);
    selBox.focus();
    selBox.select();
    document.execCommand(type, false, data);
    document.body.removeChild(selBox);
  }

  public pasteBtnClick(coordinates: { x: number; y: number; } = null as any) {
    // nothing to paste -> exit
    if (!this.canUserEdit()) {
      this.toast.show({ type: "info", text: "User doesn\'t have edit access..", })
      return;
    }

    const pasteContent = this.commonService.pasteContent;
    if (pasteContent.length === 0) return;

    const condition = (this.commonService.selectedList.length === 0) ? "cut" : "copy";
    const centralX = _.reduce(pasteContent, (sum, obj) => sum + obj.x, 0) / pasteContent.length;
    const centralY = _.reduce(pasteContent, (sum, obj) => sum + obj.y, 0) / pasteContent.length;

    let deltaX = 0;
    let deltaY = 0;
    if (coordinates) {
      deltaX = coordinates.x - centralX - (UMLElementDimension.WIDTH / 2);
      deltaY = coordinates.y - centralY - (UMLElementDimension.HEIGHT / 2);
    } else {
      if (condition === "copy") {
        deltaX += 75;
        deltaY += 75;
      }
    }

    _.forEach(pasteContent, (obj: UMLElement) => {
      let updateObj = {
        id: (condition === "cut") ? obj.id : (null as any),
        name: (condition === "cut") ? obj.name : `Copy of ${obj.name}`,
        x: obj.x + deltaX,
        y: obj.y + deltaY,
      }
      this.umlDiagram.elements.push(new UMLElement({ ...obj, ...updateObj }));
    })



    // reset
    this.commonService.pasteContent = [];
    this.escapeKeyHandler(new KeyboardEvent('escape'));
    // push to all
    this.pushUMLDiagram();
  }

  public deleteBtnClick() {
    document.dispatchEvent(new KeyboardEvent('keydown', { 'key': 'delete' }));
  }

  // toolbar set 4
  public async saveToFirebase() {

    let promise = new Promise<string>(async (resolve, reject) => {
      var svgString = new XMLSerializer().serializeToString(document.getElementById("svg")!);
      var DOMURL = self.URL || self.webkitURL || self;
      // var img = new Image();
      var svg = new Blob([svgString], { type: "image/svg+xml;charset=utf-8" });
      var url = DOMURL.createObjectURL(svg);
      const blobUrlToBase64 = async (blobUrl: string) => {
        try {
          const response = await fetch(blobUrl);
          if (!response.ok) {
            throw new Error('Network response was not ok');
          }

          const blob = await response.blob();
          const reader = new FileReader();

          return new Promise((resolve, reject) => {
            reader.onloadend = () => {
              if (reader.result) {
                resolve(reader.result);
              } else {
                reject('Failed to read the Blob URL');
              }
            };

            reader.readAsDataURL(blob);
          });
        } catch (error) {
          console.error('Error:', error);
          throw error;
        }
      }

      blobUrlToBase64(url)
        .then((base64String) => {
          console.log('Base64 String:', base64String);
          resolve(base64String as string);
        })
        .catch((error) => {
          console.error('Error:', error);
          resolve("");
        });

    });

    let src = "";
    try { src = await promise; } catch (error) { }

    const { room } = this.socket.configuration;
    const data = JSON.stringify(this.umlDiagram);
    const payload = {
      id: room,
      user: this.auth.currentUser?.uid as string,
      updatedOn: Timestamp.fromDate(new Date()),
      name: this.umlDiagram.name,
      lower_name: this.umlDiagram.name.toLowerCase(),
      src: src,
      data: data,
    };
    this.firestore.updateDocument("records", room, payload)
      .then(() => {
        this.toast.show({ type: "success", text: "Saved successfully to Firebase!" });
      }).catch((err) => {
        console.error(err);
        this.toast.show({ type: "error", text: "Error occured while saving to Firebase!", });
      })
  }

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
    //  reset activeRelationship variable
    this.resetActiveRelationship();

    this.setIgnoreMouseClick(false);
  }

  @HostListener('document:keydown.control.a', ['$event'])
  public ctrlAllHandler(event: KeyboardEvent) {
    event.preventDefault();
    this.operateAllElement(true);
    // update selectedList
    this.calcSelectedNodeList();
    //  reset activeRelationship variable
    this.resetActiveRelationship();
  }

  @HostListener('document:keydown.control.z', ['$event'])
  public ctrlZHandler(event: KeyboardEvent) {
    event.preventDefault();
    this.undoBtnClick();
  }

  @HostListener('document:keydown.control.y', ['$event'])
  public ctrlYHandler(event: KeyboardEvent) {
    event.preventDefault();
    this.redoBtnClick();
  }

  @HostListener('document:keydown.delete', ['$event'])
  public deleteHandler(event: KeyboardEvent) {
    event.preventDefault();
    if (!this.canUserEdit()) {
      this.toast.show({ type: "info", text: "User doesn\'t have edit access..", })
      return;
    }

    let removedElementIDArr: string[] = [];
    _.remove(this.umlDiagram.elements, (element: UMLElement) => {
      if (element.selected) {
        removedElementIDArr.push(element.id);
      }
      return element.selected;
    })
    _.remove(this.umlDiagram.relationships, (element: UMLRelationship) => element.selected || removedElementIDArr.includes(element.sourceElement) || removedElementIDArr.includes(element.targetElement));
    // update selectedList
    this.calcSelectedNodeList();
    //  reset activeRelationship variable
    this.resetActiveRelationship();
    // recalculate paths
    this.recalculatePath();
    this.setIgnoreMouseClick(false);
    this.pushUMLDiagram();
  }

  @HostListener('document:keydown.control.x', ['$event'])
  public ctrlCutHandler(event: KeyboardEvent) {
    event.preventDefault();
    this.cutBtnClick();
  }

  @HostListener('document:keydown.control.c', ['$event'])
  public ctrlCopyHandler(event: KeyboardEvent) {
    event.preventDefault();
    this.copyBtnClick();
  }

  @HostListener('document:keydown.control.v', ['$event'])
  public ctrlPasteHandler(event: KeyboardEvent) {
    event.preventDefault();
    this.pasteBtnClick();
  }

  /**
   * PUBLIC FUNCTIONS
  */

  public onMouseDown(event: MouseEvent) {
    // check if right click (contentmenu)
    if (event.button === 2) return;
    // close if any contextmenu exist
    this.contextService.lastContentMenu?.close();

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

        if (this.canUserEdit()) {

          // ON DRAG EVENT update x and y coordinates of selected elements
          _.forEach(this.umlDiagram.elements, (element: UMLElement) => {
            if (element.selected) {
              const deltaX = this.mouseMove.mouseX - this.mouseDown.mouseX;
              const deltaY = this.mouseMove.mouseY - this.mouseDown.mouseY;
              element.x += deltaX;
              element.y += deltaY;
            }
          })

          this.mouseDown.mouseX = this.mouseMove.mouseX;
          this.mouseDown.mouseY = this.mouseMove.mouseY;

          // ADD THIS: Trigger throttled update
          this.dragUpdate$.next();
        }

      }
    } else {
      // regular mouse move so ignore

      // relationship case -> to show floating line
      if (this.activeRelationship !== null) {
        this.mouseMove = { mouseX, mouseY }
      }

    }
  }

  public onMouseUp(event: MouseEvent) {
    // check if right click (contentmenu)
    if (event.button === 2) return;
    // close if any contextmenu exist
    this.contextService.lastContentMenu?.close();

    const mouseX: number = event.offsetX
    const mouseY: number = event.offsetY
    const ctrlPressed: boolean = event.ctrlKey
    this.mouseUp = { mouseX, mouseY }

    // element drag case
    if (this.isDragging) {

      if (this.canUserEdit()) {

        // console.log('drag called on mouse up')
        _.forEach(this.umlDiagram.elements, (element: UMLElement) => {
          const deltaX = this.mouseUp.mouseX - this.mouseMove.mouseX
          const deltaY = this.mouseUp.mouseY - this.mouseMove.mouseY
          if (element.selected) {
            element.x += deltaX
            element.y += deltaY
          }
        })

        // recalculate relationship paths for all elements
        this.recalculatePath();

        // ADD THIS: Final update on mouse up
        // Use granular updates instead of full diagram push
        this.commonService.selectedList.forEach(element => {
          this.commonService.updateElementPosition(element.id, element.x, element.y);
        });

        // Also update relationships since we recalculated paths
        this.pushUMLDiagram(); // Still needed for relationships

      } else {
        this.toast.show({ type: "info", text: "User doesn\'t have edit access..", })
      }

    } else {
      // ignore if mouse click is on toggle, add, remove buttons
      if (!this.ignoreMouseClick) {
        // simple mouse click
        if (_.isEqual(this.mouseDown, this.mouseUp)) {

          // check for activeRelationship
          // relationship click
          if (this.activeRelationship !== null) {
            this.saveRelationship(mouseX, mouseY);
          } else {
            // SIMPLE CLICK - check if an element was clicked and select that
            const elementClicked = this.elementClickChecker(ctrlPressed, mouseX, mouseY);
            console.log("elementClicked=>", elementClicked);
            if (!elementClicked) {
              // unselect if elements are selected
              if (this.commonService.selectedList.length !== 0) {
                document.dispatchEvent(new KeyboardEvent('keydown', { 'key': 'escape' }));
              } else {
                // click on blank canvas -> create new shape
                this.createShape(mouseX, mouseY)
              }
              // check if overlapping paths and elements
              this.recalculatePath()
            }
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

    _.forEach(this.umlDiagram.relationships, (relationship: UMLRelationship) => {
      relationship.selected = selectValue;
    })
  }

  public createShape(mouseX: number, mouseY: number) {

    if (!this.canUserEdit()) {
      this.toast.show({ type: "info", text: "User doesn\'t have edit access..", })
      return;
    }

    const newShape: UMLElement = new UMLElement({
      x: mouseX - (UMLElementDimension.WIDTH / 2),
      y: mouseY - (UMLElementDimension.HEIGHT / 2),
      properties: ["name", "address", "email", "userId", "password", "loginState"],
      methods: ["verifyLogin()"],
    });
    this.umlDiagram.elements.push(newShape);


    this.pushUMLDiagram();
  }


  public calcSelectedNodeList() {
    this.commonService.selectedList = _.filter(this.umlDiagram.elements, (element: UMLElement) => element.selected);
  }

  deletePropertyAndPush(item: UMLElement) {
    if (this.canUserEdit() && item.activeProperty != null) {
      item.deleteProperty();
      this.pushUMLDiagram();
    }
  }

  public toggleInterface(item: UMLElement) {
    if (!this.canUserEdit()) {
      this.toast.show({ type: "info", text: "User doesn\'t have edit access..", })
      return;
    }

    const index = _.findIndex(this.umlDiagram.elements, (element: UMLElement) => element.id === item.id);
    if (this.umlDiagram.elements[index].type === UMLElementType.INTERFACE) {
      this.umlDiagram.elements[index].type = UMLElementType.CLASS;
    } else {
      this.umlDiagram.elements[index].type = UMLElementType.INTERFACE;
    }

    this.pushUMLDiagram();
  }

  public toggleAbstract(item: UMLElement) {
    if (!this.canUserEdit()) {
      this.toast.show({ type: "info", text: "User doesn\'t have edit access..", })
      return;
    }

    const index = _.findIndex(this.umlDiagram.elements, (element: UMLElement) => element.id === item.id);
    if (this.umlDiagram.elements[index].type === UMLElementType.ABSTRACT) {
      this.umlDiagram.elements[index].type = UMLElementType.CLASS;
    } else {
      this.umlDiagram.elements[index].type = UMLElementType.ABSTRACT;
    }

    this.pushUMLDiagram();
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

  public setActiveRelation(type: UMLRelationshipType) {
    this.activeRelationship = type;
  }

  public resetActiveRelationship() {
    this.activeRelationship = null as any;
  }

  public calculateHoverPath() {
    const startX = this.commonService.selectedList[0].centerPoint.x;
    const startY = this.commonService.selectedList[0].centerPoint.y;
    const endX = this.mouseMove.mouseX;
    const endY = this.mouseMove.mouseY;
    return `M ${startX},${startY} L ${endX},${endY} Z`;
  }

  public calculateHead(item: UMLRelationship = null as any) {
    if (!item) {
      try {
        const x = this.mouseMove.mouseX;
        const y = this.mouseMove.mouseY;
        const targetCenterX = this.commonService.selectedList[0].centerPoint.x;
        const targetCenterY = this.commonService.selectedList[0].centerPoint.y;

        const theta = Math.atan2((targetCenterY - y), (targetCenterX - x)) * (180 / Math.PI);
        return `translate(${x}px, ${y}px) rotate(${theta}deg)`;
      } catch (err) {
        // console.error("ERROR in path head calculation!");
        return `translate(${this.mouseMove.mouseX} ${this.mouseMove.mouseY})`;
      }
    } else {

      const targetElement = _.find(this.umlDiagram.elements, (element: UMLElement) => element.id == item.targetElement)!;
      const targetCenterX = targetElement.centerPoint.x;
      const targetCenterY = targetElement.centerPoint.y;
      let pathArr = item.path.trimEnd().split(' ');
      const x = Number(pathArr[pathArr.length - 2]);
      const y = Number(pathArr[pathArr.length - 1]);

      const theta = Math.atan2((targetCenterY - y), (targetCenterX - x)) * (180 / Math.PI);
      return `translate(${x}px, ${y}px) rotate(${180 + theta}deg)`;

    }
  }

  public saveRelationship(mouseX: number, mouseY: number) {

    if (!this.canUserEdit()) {
      this.toast.show({ type: "info", text: "User doesn\'t have edit access..", })
      return;
    }

    const sourceElement = this.commonService.selectedList[0];
    const targetElement = _.find(this.umlDiagram.elements, (element: UMLElement) => {
      return (mouseX >= element.x
        && mouseX <= element.x + element.width
        && mouseY >= element.y
        && mouseY <= element.y + element.height
        && element.id !== sourceElement.id); // source and target elements should be different
    })

    // if yes create and push new UML relationship
    if (sourceElement && targetElement) {
      let newRelationship = new UMLRelationship({
        type: this.activeRelationship,
        sourceElement: sourceElement.id,
        targetElement: targetElement.id,
        path: this.corePathCalculation(sourceElement, targetElement),
      })
      this.umlDiagram.relationships.push(newRelationship);
    }

    // reset variables
    this.resetActiveRelationship();
    // unselect all elements
    this.operateAllElement(false);
    // update selectedList
    this.calcSelectedNodeList();


    this.pushUMLDiagram();
  }

  // called when creating, deleting, moving, toggle element
  public recalculatePath() {
    this.umlDiagram.relationships.forEach((item: UMLRelationship) => {
      let sourceElement: UMLElement = _.find(this.umlDiagram.elements, (element: UMLElement) => element.id === item.sourceElement)!;
      let targetElement: UMLElement = _.find(this.umlDiagram.elements, (element: UMLElement) => element.id === item.targetElement)!;

      if (sourceElement && targetElement) {
        let path = this.corePathCalculation(sourceElement, targetElement)
        item.path = path;
      }
    })
  }

  public corePathCalculation(sourceElement: UMLElement, targetElement: UMLElement) {
    this.astar.setStartNode(sourceElement.centerPoint.x, sourceElement.centerPoint.y);
    this.astar.setEndNode(targetElement.centerPoint.x, targetElement.centerPoint.y);
    this.astar.setWalls(this.calculateWalls(sourceElement.id, targetElement.id));
    // for in element line snippet calculation
    let payload = {
      source: {
        centralX: sourceElement.centerPoint.x,
        centralY: sourceElement.centerPoint.y,
        width: sourceElement.width,
        height: sourceElement.calcTotalHeight,
      },
      target: {
        centralX: targetElement.centerPoint.x,
        centralY: targetElement.centerPoint.y,
        width: targetElement.width,
        height: targetElement.calcTotalHeight,
      }
    }
    const path = this.astar.startPathFindingOperation(payload);
    return path;
  }

  // find walls
  public calculateWalls(startNodeID: string, endNodeID: string) {
    let wallArray: { x: number, y: number }[] = [];

    _.forEach(this.umlDiagram.elements, (element: UMLElement) => {
      // element is neither startnode nor endnode
      if (![startNodeID, endNodeID].includes(element.id)) {
        for (let x = element.x; x < (element.x + element.width); x++) {
          for (let y = element.y; y < (element.y + element.height); y++) {
            wallArray.push({ x, y });
          }
        }
      }
    })

    return wallArray;
  }


  /**
   * CONTENT MENU FUNCTIONS
  */
  public onRightClick(event: MouseEvent) {
    event.preventDefault();
    const ref = this.contextService.show({
      x: event.x,
      y: event.y,
    })

    const subscription = ref.onDidDismiss()
      .pipe(finalize(() => { subscription.unsubscribe() }))
      .subscribe((response: { result: any }) => {

        if (!this.canUserEdit() && ["cut", "copy", "paste", "delete"].includes(response.result)) {
          this.toast.show({ type: "info", text: "User doesn\'t have edit access..", })
          return;
        }

        switch (response.result) {
          case 'cut':
            this.cutBtnClick();
            break;
          case 'copy':
            this.copyBtnClick();
            break;
          case 'paste':
            const coordinates: { x: number; y: number; } = { x: event.offsetX, y: event.offsetY };
            this.pasteBtnClick(coordinates);
            break;
          case 'delete':
            this.deleteBtnClick();
            break;
          case 'selectAll':
            document.dispatchEvent(new KeyboardEvent('keydown', { ctrlKey: true, key: 'a' }));
            break;
          default:
            break;
        }
      })
  }



  /**
   * SOCKET SERVICE FUNCTIONS
  */

  public startSocketListening(): void {

    // fetchMessage
    this.socket.fetchMessage()
      .pipe(takeWhile(() => this.alive))
      .subscribe(async (data: any) => {
        console.log('fetchMessage=>', data);
        this.toast.show({ type: "info", text: data.message });

        if (data.type === 'welcome-message') {

        }
        if (data.type === 'user-joined-message') {
          // do video call logic
        }
        if (data.type === 'user-left-message') {
          // do video call logic
        }
      });

    // roomUsers
    this.socket.roomUsers()
      .pipe(takeWhile(() => this.alive))
      .subscribe((userList) => {
        console.log('roomUsers=>', userList);
        if (userList && userList.users) {

          this.userList = userList.users;
          this.socket.userList$.next(userList.users);

          // update socket config
          const arr: any[] = userList.users;

          const userObject = arr.find((user) => user.authID === this.auth.currentUser?.uid);

          if (userObject) {
            this.socket.configuration.editCan = userObject.editCan;
            this.socket.configuration.role = userObject.role;
          } else {
            // debugger;
          }

        }
      });

    // Config
    this.socket.config()
      .pipe(takeWhile(() => this.alive))
      .subscribe((userObject: any) => {
        console.log('config object=>', userObject);
        if (userObject) {
          this.socket.configuration.editCan = userObject.editCan;
          this.socket.configuration.role = userObject.role;

          if (this.socket.configuration.editCan) {
            this.toast.show({ type: "info", text: 'User granted access !' });
          } else {
            this.toast.show({ type: "info", text: 'User access now revoked !' });
          }
        }
      });

  }

  public toggleEditAccess(item: any) {
    if (item.authID === this.auth.currentUser?.uid && item.role === "creator") {
      this.toast.show({
        type: "error",
        text: "Error, operation is invalid!",
      });
      return;
    }
    const { room } = this.socket.configuration;
    this.socket.updateConfig(room, item.id, !item.editCan)
      .then((data) => {
        console.log("data=>", data);
        this.toast.show({
          type: "success",
          text: "User access updated!",
        })
      }).catch((err) => {
        console.log(err);
        this.toast.show({
          type: "error",
          text: "Try again later!",
        })
      })
  }

  // implement that on all functions
  public canUserEdit(): boolean {
    if (this.socket.configuration && !this.socket.configuration.editCan && this.socket.configuration.role === 'joinee') {
      return false;
    }
    return true;
  }

}
