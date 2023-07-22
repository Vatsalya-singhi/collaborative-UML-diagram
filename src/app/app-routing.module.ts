import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { EditorComponent } from './component/editor/editor.component';
import { DiagramBuilderComponent } from './component/diagram-builder/diagram-builder.component';


// const test: boolean = true;
const test: boolean = false;

const routes: Routes = [
  {
    path: "editor",
    component: EditorComponent,
  },
  {
    path: "test",
    component: DiagramBuilderComponent,
  },
  {
    path: "",
    redirectTo: test ? "/test" : "/editor",
    pathMatch: "full",
  },
  {
    path: "**",
    redirectTo: test ? "/test" : "/editor",
  },
];

@NgModule({
  imports: [RouterModule.forRoot(routes)],
  exports: [RouterModule]
})
export class AppRoutingModule { }
