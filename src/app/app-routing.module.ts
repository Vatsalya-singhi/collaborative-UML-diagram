import { NgModule } from '@angular/core';
import { PreloadAllModules, RouterModule, Routes } from '@angular/router';
import { EditorComponent } from './component/editor/editor.component';
import { authGuard } from './shared/guard/auth.guard';
import { roomGuard } from './shared/guard/room.guard';


const routes: Routes = [
  {
    path: "login",
    loadComponent: () => import('./component/auth/auth.component').then((m) => m.AuthComponent),
    pathMatch: "full",
  },
  {
    path: "master",
    loadComponent: () => import('./component/master/master.component').then((m) => m.MasterComponent),
    canActivate: [authGuard],
    children: [
      {
        path: "home",
        outlet: "secondary",
        loadComponent: () => import('./component/home/home.component').then((m) => m.HomeComponent),
        canActivate: [authGuard],
        pathMatch: "full",
      },
      {
        path: "projects",
        outlet: "secondary",
        loadComponent: () => import('./component/projects/projects.component').then((m) => m.ProjectsComponent),
        canActivate: [authGuard],
        pathMatch: "full",
      },
    ],
  },
  // {
  //   path: "home",
  //   loadComponent: () => import('./component/home/home.component').then((m) => m.HomeComponent),
  //   canActivate: [authGuard],
  //   pathMatch: "full",
  // },
  // {
  //   path: "projects",
  //   loadComponent: () => import('./component/projects/projects.component').then((m) => m.ProjectsComponent),
  //   canActivate: [authGuard],
  //   pathMatch: "full",
  // },
  {
    path: "editor",
    component: EditorComponent,
    canActivate: [authGuard, roomGuard],
    pathMatch: "full",
  },
  {
    path: "",
    // redirectTo: "/home",
    redirectTo: "/master/(secondary:home)",
    pathMatch: "full",
  },
  {
    // path: "**",
    path: "oksokaoskoaskdosodaks",
    // redirectTo: "/home",
    redirectTo: "/master/(secondary:home)",
  },
];

@NgModule({
  imports: [RouterModule.forRoot(routes, { preloadingStrategy: PreloadAllModules })],
  exports: [RouterModule]
})
export class AppRoutingModule { }
