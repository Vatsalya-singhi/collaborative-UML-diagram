import { Component, ElementRef, ViewChild } from '@angular/core';
import { AStarService } from 'src/app/shared/path-finder-algo/a-star.service';

@Component({
  selector: 'app-diagram-builder',
  templateUrl: './diagram-builder.component.html',
  styleUrls: ['./diagram-builder.component.scss']
})
export class DiagramBuilderComponent {
  @ViewChild('svgContainer')
  svgContainer!: ElementRef<SVGSVGElement>;
  public shapes: any[] = [];
  public lines: any[] = [];
  public selectedShape: any = null;
  public dragStartX: number = 0;
  public dragStartY: number = 0;
  public isDragging: boolean = false;


  constructor(public astar: AStarService) {

  }

  public createShape(shapeType: string, x: number, y: number): void {
    const shape = {
      type: shapeType,
      x,
      y,
      width: 100,
      height: 50
    };
    this.shapes.push(shape);
  }

  public createLine(startX: number, startY: number, endX: number, endY: number): void {
    const line = {
      startX,
      startY,
      endX,
      endY
    };
    this.lines.push(line);
  }

  public selectShape(shape: any): void {
    this.selectedShape = shape;
  }

  public onMouseDown(event: MouseEvent): void {
    const rect = this.svgContainer.nativeElement.getBoundingClientRect();
    const mouseX = event.clientX - rect.left;
    const mouseY = event.clientY - rect.top;

    const shape = this.shapes.find((s: any) =>
      mouseX >= s.x &&
      mouseX <= s.x + s.width &&
      mouseY >= s.y &&
      mouseY <= s.y + s.height
    );

    if (!shape) {
      this.createShape('rectangle', mouseX, mouseY);
    } else {
      this.selectShape(shape);
      this.isDragging = true;
      this.dragStartX = mouseX;
      this.dragStartY = mouseY;
    }
  }

  public onMouseMove(event: MouseEvent): void {
    if (!this.isDragging) {
      return;
    }

    const rect = this.svgContainer.nativeElement.getBoundingClientRect();
    const mouseX = event.clientX - rect.left;
    const mouseY = event.clientY - rect.top;

    const deltaX = mouseX - this.dragStartX;
    const deltaY = mouseY - this.dragStartY;

    this.selectedShape.x += deltaX;
    this.selectedShape.y += deltaY;
    this.dragStartX = mouseX;
    this.dragStartY = mouseY;
  }

  public onMouseUp(event: MouseEvent): void {
    if (this.isDragging) {
      const rect = this.svgContainer.nativeElement.getBoundingClientRect();
      const mouseX = event.clientX - rect.left;
      const mouseY = event.clientY - rect.top;

      if (this.selectedShape) {
        const startX = this.selectedShape.x + this.selectedShape.width / 2;
        const startY = this.selectedShape.y + this.selectedShape.height / 2;
        this.createLine(startX, startY, mouseX, mouseY);
      }
    }

    this.isDragging = false;
  }
}
