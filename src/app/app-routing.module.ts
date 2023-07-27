import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { EditorComponent } from './component/editor/editor.component';
import { AuthComponent } from './component/auth/auth.component';
import { HomeComponent } from './component/home/home.component';
import { authGuard } from './services/auth.guard';


const routes: Routes = [
  {
    path: "login",
    component: AuthComponent,
    pathMatch: "full",
  },
  {
    path: "home",
    component: HomeComponent,
    canActivate: [authGuard],
    pathMatch: "full",
  },
  {
    path: "editor",
    component: EditorComponent,
    canActivate: [authGuard],
    pathMatch: "full",
  },
  {
    path: "",
    redirectTo: "/home",
    pathMatch: "full",
  },
  {
    path: "**",
    redirectTo: "/home",
  },
];

@NgModule({
  imports: [RouterModule.forRoot(routes)],
  exports: [RouterModule]
})
export class AppRoutingModule { }
