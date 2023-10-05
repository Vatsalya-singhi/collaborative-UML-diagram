export enum UMLDiagramType {
  CLASS = "CLASS",
  COMPONENT = "COMPONENT",
  DEPLOYMENT = "DEPLOYMENT",
  OBJECT = "OBJECT",
  STATE = "STATE",
  ACTIVITY = "ACTIVITY",
}

export enum UMLElementType {
  CLASS = "CLASS",
  ABSTRACT = "ABSTRACT",
  INTERFACE = "INTERFACE",
  // COMPONENT = "COMPONENT",
  // DEPLOYMENT = "DEPLOYMENT",
  // OBJECT = "OBJECT",
  // STATE = "STATE",
  // ACTIVITY = "ACTIVITY",
}

export enum UMLElementVisibilityType {
  PUBLIC = "PUBLIC",
  PROTECTED = "PROTECTED",
  PRIVATE = "PRIVATE",
}

export enum UMLElementDimension {
  WIDTH = 125,
  HEIGHT = 102,
}

export enum CommonValues {
  ROW_HEIGHT = 16,
  INPUT_HEIGHT = 18,
  HEADER_HEIGHT = 20,
  BUFFER_HEIGHT = 8,
  LINE_BREAK = 2,
  NODE_HEADER_HEIGHT = 50,
}

export enum UMLRelationshipType {
  ASSOCIATION,
  INHERITANCE,
  DEPENDENCY,
  AGGREGATION,
  COMPOSITION,
  REALIZATION,
}

export enum UMLMultiplicityType {
  ONE_TO_ONE = "1",
  OPTIONAL_ONE_TO_ONE = "0..1",
  ONE_TO_MANY = "1..*",
  OPTIONAL_ONE_TO_MANY = "0..*",
}


export enum TOOLTYPE {
  NEW,
  OPEN,
  SAVE,

  UNDO,
  REDO,

  CUT,
  COPY,
  PASTE,
  DELETE,

  CALLPANEL,
  SETTINGPANEL,

  FIREBASE,
}

export enum THEME {
  LIGHT = "LIGHT",
  DARK = "DARK",
}
