import { NgModule } from '@angular/core';
import { BrowserModule } from '@angular/platform-browser';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';

import { provideFirebaseApp, getApp, initializeApp } from '@angular/fire/app';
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
import { AbsolutePipe } from './shared/pipe/absolute.pipe';
import { AuthComponent } from './component/auth/auth.component';
import { environment } from 'src/environments/environment';
import { HomeComponent } from './component/home/home.component';


@NgModule({
  declarations: [
    AppComponent,
    EditorComponent,
    ToolbarComponent,
    ContentComponent,
    HeaderComponent,
    AbsolutePipe,
    AuthComponent,
    HomeComponent
  ],
  imports: [
    BrowserModule,
    AppRoutingModule,

    FormsModule,
    ReactiveFormsModule,

    provideFirebaseApp(() => initializeApp(environment.firebase)),
    provideAuth(() => getAuth()),
    provideAnalytics(() => getAnalytics()),
    provideFirestore(() => getFirestore()),
    providePerformance(() => getPerformance()),

  ],
  providers: [],
  bootstrap: [AppComponent]
})
export class AppModule { }
