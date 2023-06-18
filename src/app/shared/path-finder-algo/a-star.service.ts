import { Injectable } from '@angular/core';
import { NodeItem } from '../model/node.model';

import * as _ from "lodash";
import { UMLElementDimension } from '../enum/common.enum';

@Injectable({
  providedIn: 'root'
})
export class AStarService {

  public unit: number = 5;
  public rows: number = 0;
  public cols: number = 0;
  public grid: NodeItem[][] = Array(this.rows).fill(Array(this.cols).fill(null));

  public openSet: NodeItem[] = [];
  public closeSet: NodeItem[] = [];

  public startNode: NodeItem = null as any;
  public endNode: NodeItem = null as any;
  public endNodeFound: boolean = false;

  public euclidian_heuristics: boolean = false;
  public path: NodeItem[] = [];

  constructor() { }

  public setGridDimensions(clientWidth: number, clientHeight: number) {
    this.rows = Math.floor(clientWidth / this.unit);
    this.cols = Math.floor(clientHeight / this.unit);
    this.grid = Array(this.rows).fill(Array(this.cols).fill(null));
    this.createGrid();
  }

  public createGrid() {
    for (let x = 0; x < this.rows; x++) {
      let arr = [];
      for (let y = 0; y < this.cols; y++) {
        arr.push(new NodeItem(x, y));
      }
      this.grid[x] = arr;
    }
    // set neighbours
    for (let x = 0; x < this.rows; x++) {
      for (let y = 0; y < this.cols; y++) {
        this.grid[x][y].addNeighbours(this.grid, this.rows, this.cols);
      }
    }
  }


  public setStartNode(x: number, y: number) {
    try {
      const gridcoordX = Math.floor(x / this.unit);
      const gridcoordY = Math.floor(y / this.unit);
      this.startNode = this.grid[gridcoordX][gridcoordY];
      this.startNode.setWall(false); // just to be sure
      this.openSet = [this.startNode]; // add to openset
    } catch (err) {
      console.error("Start Node ERROR");
      debugger;
    }
  }
  public setEndNode(x: number, y: number) {
    try {
      const gridcoordX = Math.floor(x / this.unit);
      const gridcoordY = Math.floor(y / this.unit);
      this.endNode = this.grid[gridcoordX][gridcoordY];
      this.endNode.setWall(false); // just to be sure
    } catch (err) {
      console.error("End Node ERROR");
      debugger;
    }
  }
  public setWalls(wallArr: { x: number, y: number }[]) {
    _.forEach(wallArr, ({ x, y }) => {
      try {
        const gridcoordX = Math.floor(x / this.unit);
        const gridcoordY = Math.floor(y / this.unit);
        if (this.grid[gridcoordX][gridcoordY]) {
          this.grid[gridcoordX][gridcoordY]?.setWall(true);
        }
      } catch (err) {
        console.error("set Wall ERROR");
        debugger;
      }
    })
  }



  public startPathFindingOperation(payload: { source: { centralX: number; centralY: number; width: UMLElementDimension; height: number; }; target: { centralX: number; centralY: number; width: UMLElementDimension; height: number; }; }) {
    // reset params before next function call
    this.closeSet = [];
    this.endNodeFound = false;
    this.createGrid();    // reset grid weights VERY VERY IMPORTANT
    // reset params before next function call

    while (this.openSet.length > 0 && this.endNodeFound == false) {
      this.draw();
    }

    return this.calcPath(payload);
  }

  public calcPath(payload: { source: { centralX: number; centralY: number; width: UMLElementDimension; height: number; }; target: { centralX: number; centralY: number; width: UMLElementDimension; height: number; }; }) {
    const unit = this.unit;

    // REMOVE THIS !!!!
    this.endNodeFound = false;

    if (this.endNodeFound) {
      console.log("PATH FOUND");
      let start = ``;
      _.forEach(this.path, (node: NodeItem) => {

        let xValue = Math.floor(node.x * unit);
        let yValue = Math.floor(node.y * unit);

        // let pointInsideSourceCondition = (xValue >= payload.source.startX
        //   && xValue <= payload.source.endX
        //   && yValue >= payload.source.startY
        //   && yValue <= payload.source.endY);

        // let pointInsideTargetCondition = (xValue >= payload.target.startX
        //   && xValue <= payload.target.endX
        //   && yValue >= payload.target.startY
        //   && yValue <= payload.target.endY);

        let pointInsideSourceCondition = (xValue >= payload.source.centralX - (payload.source.width / 2)
          && xValue <= payload.source.centralX + (payload.source.width / 2)
          && yValue >= payload.source.centralY - (payload.source.height / 2)
          && yValue <= payload.source.centralY + (payload.source.height / 2));

        let pointInsideTargetCondition = (xValue >= payload.target.centralX - (payload.source.width / 2)
          && xValue <= payload.target.centralX + (payload.source.width / 2)
          && yValue >= payload.target.centralY - (payload.source.height / 2)
          && yValue <= payload.target.centralY + (payload.source.height / 2));

        // add if x and y not inside the source or target
        if (!(pointInsideSourceCondition || pointInsideTargetCondition)) {
          if (start.length == 0) {
            start = start + ` M ${xValue} ${yValue} `
          } else {
            start = start + ` L ${xValue} ${yValue} `
          }
        }
      });
      return start;
    } else {
      console.log("NO PATH FOUND drawing straight line !");

      const slope = (payload.target.centralY - payload.source.centralY) / (payload.target.centralX - payload.source.centralX);
      const tetha = Math.atan(slope);

      // source calc
      const source_x_offset = Math.floor(((payload.source.width / 2) * Math.cos(tetha)) / unit);
      const source_y_offset = Math.floor(((payload.source.height / 2) * Math.sin(tetha)) / unit);

      const centerX1 = Math.floor((payload.source.centralX) / unit);
      const centerY1 = Math.floor((payload.source.centralY) / unit);
      let finalSource: { x: number, y: number } = { x: 0, y: 0 };

      if (centerX1 + source_x_offset <= this.endNode.x) {
        finalSource.x = centerX1 + source_x_offset;
      } else {
        finalSource.x = centerX1 - source_x_offset;
      }

      if (centerY1 + source_y_offset <= this.endNode.y) {
        finalSource.y = centerY1 + source_y_offset;
      } else {
        finalSource.y = centerY1 - source_y_offset;
      }

      // target calc
      const target_x_offset = Math.floor(((payload.target.width / 2) * Math.cos(tetha)) / unit);
      const target_y_offset = Math.floor(((payload.target.height / 2) * Math.sin(tetha)) / unit);

      const centerX2 = Math.floor((payload.target.centralX) / unit);
      const centerY2 = Math.floor((payload.target.centralY) / unit);
      let finalTarget: { x: number, y: number } = { x: 0, y: 0 };

      if (centerX2 - target_x_offset >= this.startNode.x) {
        finalTarget.x = centerX2 - target_x_offset;
      } else {
        finalTarget.x = centerX2 + target_x_offset;
      }

      if (centerY2 + target_y_offset <= this.startNode.y) {
        finalTarget.y = centerY2 + target_y_offset;
      } else {
        finalTarget.y = centerY2 - target_y_offset;
      }

      return `M ${Math.floor(finalSource.x * unit)} ${Math.floor(finalSource.y * unit)} L ${Math.floor(finalTarget.x * unit)} ${Math.floor(finalTarget.y * unit)}`;

    }

  }



  public draw() {
    if (this.openSet.length > 0) {
      // find lowest f value in openset
      var winner: number = 0;
      for (let i = 0; i < this.openSet.length; i++) {
        if (this.openSet[i].f < this.openSet[winner].f) {
          winner = i;
        }
      }

      var current = this.openSet[winner];
      // endNode found -> path ends
      if (current.id == this.endNode.id) {
        this.endNodeFound = true;
        let path = [];
        let temp = current;
        path.push(temp);
        while (temp.previous) {
          path.unshift(temp.previous);
          temp = temp.previous;
        }
        this.path = path;
        return;
      }

      this.openSet.splice(winner, 1);
      this.closeSet.push(current);

      for (const neighbour of current.neighbours) {

        if (!this.closeSet.includes(neighbour) && !neighbour.wall) {
          var tempG = current.g + 1

          let betterGValue = false;
          if (this.openSet.includes(neighbour)) {
            if (tempG < neighbour.g) {
              neighbour.g = tempG;
              betterGValue = true;
            }
          } else {
            neighbour.g = tempG;
            betterGValue = true;
            this.openSet.push(neighbour);
          }

          if (betterGValue) {
            neighbour.h = this.calculate_heuristics(neighbour, this.endNode);
            neighbour.f = neighbour.g + neighbour.h;
            neighbour.previous = current;
          }

        }

      }

    }
  }

  public calculate_heuristics(a: NodeItem, b: NodeItem) {
    if (this.euclidian_heuristics) {
      // EUCLIDIAN distance (SLOWER)
      return Math.sqrt((a.x - b.x) * (a.x - b.x) + (a.y - b.y) * (a.y - b.y));
    } else {
      // MANHATTAN distance (FASTER)
      return Math.abs(a.x - b.x) + Math.abs(a.y - b.y);
    }
  }





  // UNNECESSARY FUNCTIONS

  public isStartNode(node: NodeItem) {
    return _.isEqual(node, this.startNode);
  }

  public isEndNode(node: NodeItem) {
    return _.isEqual(node, this.endNode);
  }

  public partOfPath(node: NodeItem) {
    let index = _.findIndex(this.path, (pathNode: NodeItem) => pathNode.id === node.id)
    if (index == -1) return false;
    return true
  }

}
