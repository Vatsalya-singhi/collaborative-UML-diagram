import { Injectable } from '@angular/core';
import { NodeItem } from '../model/node.model';

import * as _ from "lodash";

@Injectable({
  providedIn: 'root'
})
export class AStarService {

  // public rows: number = 557;
  // public cols: number = 1364;
  public rows: number = 90;
  public cols: number = 190;
  public grid: NodeItem[][] = Array(this.rows).fill(Array(this.cols).fill(null));

  public openSet: NodeItem[] = [];
  public closeSet: NodeItem[] = [];

  public startNode: NodeItem = null as any;
  public endNode: NodeItem = null as any;
  public endNodeFound: boolean = false;

  public euclidian_heuristics: boolean = false;
  public path: NodeItem[] = [];

  constructor() {
    console.time("concatenation");
    console.log("----------------------------------------");

    this.createGrid();

    this.startNode = this.grid[0][0];
    this.startNode.wall = false;
    this.endNode = this.grid[this.rows - 1][this.cols - 1];
    this.endNode.wall = false;

    this.openSet.push(this.startNode);


    while (this.openSet.length > 0 && this.endNodeFound == false) {
      this.draw();
    }

    if (this.endNodeFound == false) {
      console.log("no solution exist!");
    }

    console.log("----------------------------------------");
    console.timeEnd("concatenation");
  }

  public createGrid() {
    for (let x = 0; x < this.rows; x++) {
      let arr = [];
      for (let y = 0; y < this.cols; y++) {
        arr.push(new NodeItem(x, y));
      }
      this.grid[x] = arr;
    }

    for (let x = 0; x < this.rows; x++) {
      for (let y = 0; y < this.cols; y++) {
        this.grid[x][y].addNeighbours(this.grid, this.rows, this.cols);
      }
    }

  }

  public draw() {
    if (this.openSet.length > 0) {
      // keep going
      var winner: number = 0;
      for (var i = 0; i < this.openSet.length; i++) {
        if (this.openSet[i].f < this.openSet[winner].f) {
          winner = i;
        }
      }

      var current = this.openSet[winner];

      if (_.isEqual(current, this.endNode)) {
        this.endNodeFound = true;
        var path = [];
        var temp = current;
        path.push(temp);
        while (temp.previous) {
          path.unshift(temp.previous);
          // path.push(temp.previous);
          temp = temp.previous;
        }
        console.log("PATH FOUND => ");
        _.forEach(path, (element: NodeItem) => {
          console.log(element.x, element.y);
        })

        this.path = path;
        return;
      }

      this.openSet.splice(winner, 1);
      this.closeSet.push(current);

      const neighbours = current.neighbours;
      for (let i = 0; i < neighbours.length; i++) {
        const neighbour = neighbours[i];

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
      return Math.sqrt((a.x - b.x) * (a.x - b.x) + (a.y - b.y) * (a.y - b.y)); // EUCLIDIAN distance
    } else {
      return Math.abs(a.x - b.x) + Math.abs(a.y - b.y); // MANHATTAN distance
    }
  }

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
