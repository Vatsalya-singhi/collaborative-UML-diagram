// UMLDiagram class representing the UML diagram
export interface UMLDiagram {
  name: string;
  type: string;
  elements: UMLElement[];
  relationships: UMLRelationship[];
  layout: DiagramLayout;
}

// UMLElement class representing an individual element/component in the UML diagram
export interface UMLElement {
  name: string;
  type: string;
  visibility: string;
  properties: string[];
  methods: string[];

  // name: The name or identifier of the element(e.g., "customer", "employee", "account").
  // type: The type of the element(e.g., "class", "interface", "actor").
  // visibility: The visibility level of the element(e.g., "public", "private", "protected").
  // properties: An array of properties associated with the element(e.g., ["id", "name", "age"]).
  // methods: An array of methods associated with the element(e.g., ["calculateSalary()", "updateData()"]).
}

// UMLRelationship class representing the relationships between elements in the UML diagram
export interface UMLRelationship {
  type: string;
  sourceElement: string;
  targetElement: string;
  multiplicity: string;
  role: string;

  // Multiplicity
  // "1": Indicates a one - to - one relationship.
  // "0..1": Indicates an optional one - to - one relationship.
  // "1..*": Indicates a one - to - many relationship.
  // "0..*": Indicates an optional one - to - many relationship.
  // "Custom numeric values": You can also use custom numeric values to specify more specific cardinalities.

  // Role:
  // Empty or blank: If the role or label for the relationship is not required or not applicable.
  // Descriptive role names: You can provide descriptive role names to indicate the nature or purpose of the relationship.For example, "sender", "receiver", "parent", "child", etc.
  // Custom labels or identifiers: You can use custom labels or identifiers to uniquely identify the role in the relationship.
}

// DiagramLayout class representing the visual layout and style of the UML diagram
export interface DiagramLayout {
  backgroundColor: string;
  gridSettings: GridSettings;
  fontSize: number;
  lineStyle: string;
  zoomLevel: number;
}

// GridSettings class representing the spacing and alignment of the grid or guidelines
export interface GridSettings {
  spacing: number;
  alignment: string;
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