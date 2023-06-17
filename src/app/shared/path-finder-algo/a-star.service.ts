import { Injectable } from '@angular/core';
import { NodeItem } from '../model/node.model';

import * as _ from "lodash";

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
      }
    })
  }



  public startPathFindingOperation(payload: { source: { startX: number; endX: number; startY: number; endY: number; }; target: { startX: number; endX: number; startY: number; endY: number; }; }) {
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

  public calcPath(payload: { source: { startX: number; endX: number; startY: number; endY: number; }; target: { startX: number; endX: number; startY: number; endY: number; }; }) {
    const unit = this.unit;
    if (this.endNodeFound) {
      console.log("PATH FOUND");
      let start = ``;
      _.forEach(this.path, (node: NodeItem, index: number) => {

        let xValue = Math.floor(node.x * unit);
        let yValue = Math.floor(node.y * unit);

        let pointInsideSourceCondition = (xValue >= payload.source.startX
          && xValue <= payload.source.endX
          && yValue >= payload.source.startY
          && yValue <= payload.source.endY);

        let pointInsideTargetCondition = (xValue >= payload.target.startX
          && xValue <= payload.target.endX
          && yValue >= payload.target.startY
          && yValue <= payload.target.endY);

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
      return `M ${Math.floor(this.startNode.x * unit)} ${Math.floor(this.startNode.y * unit)} L ${Math.floor(this.endNode.x * unit)} ${Math.floor(this.endNode.y * unit)}`;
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
