import { NgModule } from '@angular/core';
import { BrowserModule } from '@angular/platform-browser';

import { AppRoutingModule } from './app-routing.module';
import { AppComponent } from './app.component';
import { EditorComponent } from './component/editor/editor.component';
import { ToolbarComponent } from './component/editor/toolbar/toolbar.component';
import { ContentComponent } from './component/editor/content/content.component';
import { HeaderComponent } from './component/editor/header/header.component';
import { AbsolutePipe } from './shared/pipe/absolute.pipe';
import { AuthComponent } from './component/auth/auth.component';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';

@NgModule({
  declarations: [
    AppComponent,
    EditorComponent,
    ToolbarComponent,
    ContentComponent,
    HeaderComponent,
    AbsolutePipe,
    AuthComponent
  ],
  imports: [
    BrowserModule,
    AppRoutingModule,

    FormsModule,
    ReactiveFormsModule,
  ],
  providers: [],
  bootstrap: [AppComponent]
})
export class AppModule { }
