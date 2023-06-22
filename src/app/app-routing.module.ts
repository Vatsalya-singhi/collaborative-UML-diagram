import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { EditorComponent } from './component/editor/editor.component';
// import { DiagramBuilderComponent } from './component/diagram-builder/diagram-builder.component';

const routes: Routes = [
  {
    path: "editor",
    component: EditorComponent,
  },
  {
    path: "test",
    // component: DiagramBuilderComponent,
    component: EditorComponent,
  },
  {
    path: "",
    redirectTo: "/editor",
    // redirectTo: "/test",
    pathMatch: "full",
  },
  {
    path: "**",
    redirectTo: "/editor",
    // redirectTo: "/test",
  },
];

@NgModule({
  imports: [RouterModule.forRoot(routes)],
  exports: [RouterModule]
})
export class AppRoutingModule { }
