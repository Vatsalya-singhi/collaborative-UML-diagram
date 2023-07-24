import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { EditorComponent } from './component/editor/editor.component';
import { AuthComponent } from './component/auth/auth.component';


const routes: Routes = [
  {
    path: "auth",
    component: AuthComponent,
    pathMatch: "full",
  },
  {
    path: "editor",
    component: EditorComponent,
    pathMatch: "full",
  },
  {
    path: "",
    redirectTo: "/editor",
    pathMatch: "full",
  },
  {
    path: "**",
    redirectTo: "/editor",
  },
];

@NgModule({
  imports: [RouterModule.forRoot(routes)],
  exports: [RouterModule]
})
export class AppRoutingModule { }
