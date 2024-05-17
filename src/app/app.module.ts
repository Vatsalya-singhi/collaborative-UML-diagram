import { NgModule } from '@angular/core';
import { BrowserModule } from '@angular/platform-browser';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { BrowserAnimationsModule } from '@angular/platform-browser/animations';

import { provideFirebaseApp, initializeApp } from '@angular/fire/app';
import { getAuth, provideAuth } from '@angular/fire/auth';
import { getFirestore, provideFirestore } from '@angular/fire/firestore';
import { getAnalytics, provideAnalytics } from '@angular/fire/analytics';
import { getPerformance, providePerformance } from '@angular/fire/performance';

import { AppRoutingModule } from './app-routing.module';
import { AppComponent } from './app.component';
import { EditorComponent } from './component/editor/editor.component';
import { ToolbarComponent } from './component/editor/toolbar/toolbar.component';
import { ContentComponent } from './component/editor/content/content.component';
import { HeaderComponent } from './component/editor/header/header.component';
import { AuthComponent } from './component/auth/auth.component';
import { HomeComponent } from './component/home/home.component';

import { AbsolutePipe } from './shared/pipe/absolute.pipe';
import { environment } from 'src/environments/environment';
import { TOAST_CONFIG_TOKEN, defaultToastConfig } from './shared/component/toast/toast-config';
import { ToastModule } from './shared/component/toast/toast.module';
import { OverlayContainer, FullscreenOverlayContainer } from '@angular/cdk/overlay';
import { DIALOG_CONFIG_TOKEN, defaultDialogConfig } from './shared/component/dialog/dialog-config';
import { DialogModule } from './shared/component/dialog/dialog.module';
import { ContentMenuModule } from './shared/component/context-menu/context-menu.module';
import { ContentMenu_CONFIG_TOKEN, defaultContentMenuConfig } from './shared/component/context-menu/context-menu-config';

import { SocketIoModule, SocketIoConfig } from 'ngx-socket-io';
import { CallPanelComponent } from './component/editor/call-panel/call-panel.component';
import { ProjectsComponent } from './component/projects/projects.component';
import { MasterComponent } from './component/master/master.component';

// const socketOptions: SocketIoConfig['options'] = {
//   reconnectionAttempts: 1,
//   reconnection: false,
//   autoConnect: true,
// };

const config: SocketIoConfig = {
  url: 'http://localhost:3000',
  // url: 'https://canvassocketypescript.herokuapp.com',
  // url: 'https://canvasharesocket.herokuapp.com',
  // options : socketOptions,
};

@NgModule({
  declarations: [
    AppComponent,

    EditorComponent,
    ToolbarComponent,
    ContentComponent,
    HeaderComponent,

    AbsolutePipe,
    CallPanelComponent,
  ],
  imports: [
    BrowserModule,
    BrowserAnimationsModule,
    AppRoutingModule,

    FormsModule,
    ReactiveFormsModule,

    provideFirebaseApp(() => initializeApp(environment.firebase)),
    provideAuth(() => getAuth()),
    provideAnalytics(() => getAnalytics()),
    provideFirestore(() => getFirestore()),
    providePerformance(() => getPerformance()),


    AuthComponent,
    HomeComponent,
    ProjectsComponent,
    MasterComponent,


    ToastModule.forRoot(),
    DialogModule.forRoot(),
    ContentMenuModule.forRoot(),

    SocketIoModule.forRoot(config),
  ],
  providers: [
    {
      provide: TOAST_CONFIG_TOKEN,
      useValue: { ...defaultToastConfig },
    },
    {
      provide: DIALOG_CONFIG_TOKEN,
      useValue: { ...defaultDialogConfig },
    },
    {
      provide: ContentMenu_CONFIG_TOKEN,
      useValue: { ...defaultContentMenuConfig },
    },
    {
      provide: OverlayContainer,
      useClass: FullscreenOverlayContainer
    }
  ],
  bootstrap: [AppComponent],
})
export class AppModule { }
