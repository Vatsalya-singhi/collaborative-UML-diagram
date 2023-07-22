import { CommonValues, UMLDiagramType, UMLElementDimension, UMLElementType, UMLElementVisibilityType, UMLMultiplicityType, UMLRelationshipType } from "../enum/common.enum";
import * as _ from 'lodash';

// UMLDiagram class representing the UML diagram
export interface I_UMLDiagram {
  name: string;
  type: UMLDiagramType;
  elements: UMLElement[];
  relationships: UMLRelationship[];
  layout: DiagramLayout;
}
export class UMLDiagram {
  public name: string;
  public type: UMLDiagramType;
  public elements: UMLElement[];
  public relationships: UMLRelationship[];
  public layout: DiagramLayout;

  constructor(obj: Partial<I_UMLDiagram> = {}) {
    this.name = obj.name ?? "Collaborative UML Editor Demo";
    this.type = obj.type ?? UMLDiagramType.CLASS;
    this.elements = obj.elements ?? [] as UMLElement[];
    if (obj.elements) {
      this.elements = [];
      obj.elements.forEach((x) => this.elements.push(new UMLElement(x)));
    } else {
      this.elements = [] as UMLElement[];
    }
    this.relationships = obj.relationships ?? [] as UMLRelationship[];
    if (obj.relationships) {
      this.relationships = [];
      obj.relationships.forEach((x) => this.relationships.push(new UMLRelationship(x)));
    } else {
      this.relationships = [] as UMLRelationship[];
    }
    this.layout = obj.layout ?? new DiagramLayout();
  }
}

// UMLElement class representing an individual element/component in the UML diagram
export interface I_UMLElement {
  id: string;
  name: string;
  type: UMLElementType;
  visibility: UMLElementVisibilityType;
  properties: string[];
  showProperties: boolean;
  methods: string[];
  showMethods: boolean;
  x: number;
  y: number;
  width: UMLElementDimension;
  height: UMLElementDimension;
  selected: boolean;

  showNodeNameInput: boolean;
  showPropertyInput: boolean;
  showMethodInput: boolean;

  activeProperty: number;
  activeMethod: number;
}
export class UMLElement {
  public id: string;
  public name: string;
  public type: UMLElementType;
  public visibility: UMLElementVisibilityType;
  public properties: string[];
  public showProperties: boolean;
  public methods: string[];
  public showMethods: boolean;
  public x: number;
  public y: number;
  public width: UMLElementDimension;
  public height: UMLElementDimension;
  public selected: boolean;

  public showNodeNameInput: boolean;
  public showPropertyInput: boolean;
  public showMethodInput: boolean;

  public activeProperty: number;
  public activeMethod: number;

  constructor(obj: Partial<I_UMLElement> = {}) {
    this.id = obj.id ?? crypto.randomUUID();
    this.name = obj.name ?? "USER";
    this.type = obj.type ?? UMLElementType.CLASS;
    this.visibility = obj.visibility ?? UMLElementVisibilityType.PUBLIC;
    this.properties = obj.properties ?? [];
    this.showProperties = obj.showProperties ?? false;
    this.methods = obj.methods ?? [];
    this.showMethods = obj.showMethods ?? false;
    this.x = obj.x ?? 0;
    this.y = obj.y ?? 0;
    this.width = obj.width ?? UMLElementDimension.WIDTH;
    this.height = this.calcTotalHeight ?? UMLElementDimension.HEIGHT;
    this.selected = obj.selected ?? false;

    this.showNodeNameInput = obj.showNodeNameInput ?? false;
    this.showPropertyInput = obj.showPropertyInput ?? false;
    this.showMethodInput = obj.showMethodInput ?? false;

    this.activeProperty = obj.activeProperty ?? null as any;
    this.activeMethod = obj.activeMethod ?? null as any;
  }

  public toggleNodeNameInput() {
    this.showNodeNameInput = !this.showNodeNameInput;
  }

  public updateNodeName($event: any) {
    this.name = $event.target.value;
  }

  public togglePropertyInput() {
    this.showPropertyInput = !this.showPropertyInput;
  }

  public insertProperty($event: any) {
    const value: string = $event.target.value;
    if (value.length > 0) {
      this.properties.push(value);
    }
  }

  public deleteProperty() {
    this.properties.splice(this.activeProperty, 1);
    this.setActiveProperty(null as any);
  }

  public setActiveProperty(value: number) {
    if (this.activeProperty === value) {
      this.activeProperty = null as any;
    } else {
      this.activeProperty = value;
    }
  }

  public toggleMethodInput() {
    this.showMethodInput = !this.showMethodInput;
  }

  public insertMethod($event: any) {
    const value: string = $event.target.value;
    if (value.length > 0) {
      this.methods.push(value);
    }
  }

  public deleteMethod() {
    this.methods.splice(this.activeMethod, 1);
    this.setActiveMethod(null as any);
  }

  public setActiveMethod(value: number) {
    if (this.activeMethod === value) {
      this.activeMethod = null as any;
    } else {
      this.activeMethod = value;
    }
  }


  public toggleShowProperties() {
    this.showProperties = !this.showProperties;
  }

  public toggleShowMethods() {
    this.showMethods = !this.showMethods;
  }

  get propertyHeaderTransform() {
    const nodeHeaderHeight = CommonValues.NODE_HEADER_HEIGHT; // node header g tag
    const lineBreakRectHeight = CommonValues.LINE_BREAK; // line break rect tag
    return nodeHeaderHeight + lineBreakRectHeight;
  }

  get propertyBodyYCoordinate() {
    const currentHeight = this.propertyHeaderTransform;
    const propertyHeaderHeight = CommonValues.HEADER_HEIGHT; // Attribute Row g tag
    return currentHeight + propertyHeaderHeight;
  }

  get methodHeaderTransform() {
    const currentHeight = this.propertyBodyYCoordinate;
    const propertyParentHeight = this.calPropertyParentHeight;
    return currentHeight + propertyParentHeight;
  }

  get methodBodyYCoordinate() {
    const currentHeight = this.methodHeaderTransform;
    const methodHeaderHeight = CommonValues.HEADER_HEIGHT; // Operation Row g tag
    return currentHeight + methodHeaderHeight;
  }

  get lastRowYCoordinate() {
    const currentHeight = this.methodBodyYCoordinate;
    const methodParentHeight = this.calMethodParentHeight;
    return currentHeight + methodParentHeight;
  }

  get calcTotalHeight() {
    const currentHeight = this.lastRowYCoordinate;
    const buffer = CommonValues.BUFFER_HEIGHT;
    return currentHeight + buffer;
  }

  // to join nodes using center points
  // public calcCenterPoint()
  get centerPoint() {
    const centerX = this.x + (this.width / 2);
    const centerY = this.y + (this.calcTotalHeight / 2);
    // const centerY = this.y + (this.height / 2);
    return { x: centerX, y: centerY };
  }


  get calPropertyParentHeight() {
    const propertyHeight = this.showProperties ? CommonValues.ROW_HEIGHT * this.properties.length : 0;
    const inputBuffer = this.showPropertyInput ? CommonValues.INPUT_HEIGHT : 0;
    return propertyHeight + inputBuffer;
  }

  get calMethodParentHeight() {
    const methodHeight = this.showMethods ? CommonValues.ROW_HEIGHT * this.methods.length : 0;
    const inputBuffer = this.showMethodInput ? CommonValues.INPUT_HEIGHT : 0;
    return methodHeight + inputBuffer;
  }

  get isAbstract() {
    return this.type === UMLElementType.ABSTRACT;
  }

  get isInterface() {
    return this.type === UMLElementType.INTERFACE;
  }

  // name: The name or identifier of the element(e.g., "customer", "employee", "account").
  // type: The type of the element(e.g., "class", "interface", "abstract").
  // visibility: The visibility level of the element(e.g., "public", "private", "protected").
  // properties: An array of properties associated with the element(e.g., ["id", "name", "age"]).
  // showProperties: show/hide properties
  // methods: An array of methods associated with the element(e.g., ["calculateSalary()", "updateData()"]).
  // showMethods: show/hide methods
  // x: x axis coordinates
  // y: y axis coordinates
  // width: UML element width
  // height: UML element height
  // selected: element is clicked on or selected
}

// UMLRelationship class representing the relationships between elements in the UML diagram
export interface I_UMLRelationship {
  id: string;
  selected: boolean;
  path: string;

  type: UMLRelationshipType;
  sourceElement: string;
  targetElement: string;
  multiplicity: string;
  role: string;
}
export class UMLRelationship {
  public id: string;
  public selected: boolean;
  public path: string;

  public type: UMLRelationshipType;
  public sourceElement: string;
  public targetElement: string;
  public multiplicity: string;
  public role: string;

  constructor(obj: Partial<I_UMLRelationship> = {}) {
    this.id = obj.id ?? crypto.randomUUID();
    this.selected = obj.selected ?? false;
    this.path = obj.path ?? "";

    this.type = obj.type ?? UMLRelationshipType.ASSOCIATION;
    this.sourceElement = obj.sourceElement ?? null as any;
    this.targetElement = obj.targetElement ?? null as any;
    this.multiplicity = obj.multiplicity ?? UMLMultiplicityType.ONE_TO_ONE;
    this.role = obj.role ?? "";
  }

  // Role:
  // Empty or blank: If the role or label for the relationship is not required or not applicable.
  // Descriptive role names: You can provide descriptive role names to indicate the nature or purpose of the relationship.For example, "sender", "receiver", "parent", "child", etc.
  // Custom labels or identifiers: You can use custom labels or identifiers to uniquely identify the role in the relationship.
}

// DiagramLayout class representing the visual layout and style of the UML diagram
export interface I_DiagramLayout {
  backgroundColor: string;
  gridSettings: GridSettings;
  fontSize: number;
  lineStyle: string;
  zoomLevel: number;
}
export class DiagramLayout {
  public backgroundColor: string;
  public gridSettings: GridSettings;
  public fontSize: number;
  public lineStyle: string;
  public zoomLevel: number;

  constructor(obj: Partial<I_DiagramLayout> = {}) {
    this.backgroundColor = obj.backgroundColor ?? "";
    this.gridSettings = obj.gridSettings ?? new GridSettings();
    this.fontSize = obj.fontSize ?? 0;
    this.lineStyle = obj.lineStyle ?? "";
    this.zoomLevel = obj.zoomLevel ?? 0;
  }
}

// GridSettings class representing the spacing and alignment of the grid or guidelines
export interface I_GridSettings {
  spacing: number;
  alignment: string;
}
export class GridSettings {
  public spacing: number;
  public alignment: string;

  constructor(obj: Partial<I_GridSettings> = {}) {
    this.spacing = obj.spacing ?? 0;
    this.alignment = obj.alignment ?? "";
  }
}



/**
// Usage example
const myUMLDiagram = new UMLDiagram();
myUMLDiagram.name = 'My Class Diagram';
myUMLDiagram.type = 'Class Diagram';
myUMLDiagram.elements = [
  {
    name: 'ClassA',
    type: 'class',
    visibility: 'public',
    properties: ['property1', 'property2'],
    methods: ['method1', 'method2']
  },
  {
    name: 'ClassB',
    type: 'class',
    visibility: 'private',
    properties: ['property3'],
    methods: ['method3']
  }
];
myUMLDiagram.relationships = [
  {
    type: 'association',
    sourceElement: 'ClassA',
    targetElement: 'ClassB',
    multiplicity: '1 to 1',
    role: ''
  }
];
myUMLDiagram.layout = {
  backgroundColor: '#ffffff',
  gridSettings: {
    spacing: 10,
    alignment: 'center'
  },
  fontSize: 12,
  lineStyle: 'solid',
  zoomLevel: 1.0
};
*/
