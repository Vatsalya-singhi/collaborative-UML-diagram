export class NodeItem {

  public id: string;

  // coordinates
  public x: number;
  public y: number;

  public f: number;
  public g: number;
  public h: number;

  public wall: boolean = false;

  public neighbours: NodeItem[] = [];
  public previous: NodeItem = null as any;

  public includeNeighbours: boolean = false;

  constructor(x: number, y: number) {
    this.id = crypto.randomUUID();
    this.x = x;
    this.y = y;
    this.f = 0;
    this.g = 0;
    this.h = 0;
  }

  public addNeighbours(grid: NodeItem[][], rows: number, cols: number) {
    let arr = [];
    if (this.x < rows - 1) {
      arr.push(grid[this.x + 1][this.y]);
    }
    if (this.x > 0) {
      arr.push(grid[this.x - 1][this.y]);
    }
    if (this.y < cols - 1) {
      arr.push(grid[this.x][this.y + 1]);
    }
    if (this.y > 0) {
      arr.push(grid[this.x][this.y - 1]);
    }


    // diagonals
    if (this.includeNeighbours) {
      if (this.x > 0 && this.y > 0) {
        arr.push(grid[this.x - 1][this.y - 1]);
      }
      if (this.x < rows - 1 && this.y > 0) {
        arr.push(grid[this.x + 1][this.y - 1]);
      }
      if (this.x > 0 && this.y < cols - 1) {
        arr.push(grid[this.x - 1][this.y + 1]);
      }
      if (this.x < rows - 1 && this.y < cols - 1) {
        arr.push(grid[this.x + 1][this.y + 1]);
      }
    }


    this.neighbours = arr;
  }

  public setWall(value: boolean) {
    this.wall = value;
  }

}
