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
    const gridcoordX = Math.floor(x / this.unit);
    const gridcoordY = Math.floor(y / this.unit);
    this.startNode = this.grid[gridcoordX][gridcoordY];
    this.startNode.setWall(false); // just to be sure
    this.openSet = [this.startNode]; // add to openset
  }
  public setEndNode(x: number, y: number) {
    const gridcoordX = Math.floor(x / this.unit);
    const gridcoordY = Math.floor(y / this.unit);
    this.endNode = this.grid[gridcoordX][gridcoordY];
    this.endNode.setWall(false); // just to be sure
  }
  public setWalls(wallArr: { x: number, y: number }[]) {
    _.forEach(wallArr, ({ x, y }) => {
      const gridcoordX = Math.floor(x / this.unit);
      const gridcoordY = Math.floor(y / this.unit);
      this.grid[gridcoordX][gridcoordY].setWall(true);
    })
  }



  public startPathFindingOperation() {
    // reset params before next function call
    this.closeSet = [];
    this.endNodeFound = false;
    this.createGrid();    // reset grid weights VERY VERY IMPORTANT
    // reset params before next function call

    while (this.openSet.length > 0 && this.endNodeFound == false) {
      this.draw();
    }

    const unit = this.unit;
    if (this.endNodeFound) {
      console.log("PATH FOUND");
      let start = `M ${this.startNode.x * unit} ${this.startNode.y * unit} `;
      _.forEach(this.path, (node: NodeItem) => {
        start = start + ` L ${Math.floor(node.x * unit)} ${Math.floor(node.y * unit)} `
      });
      return start;
    } else {
      console.log("NO PATH FOUND!");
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
