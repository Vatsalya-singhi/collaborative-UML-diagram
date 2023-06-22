import { NgModule } from '@angular/core';
import { BrowserModule } from '@angular/platform-browser';

import { AppRoutingModule } from './app-routing.module';
import { AppComponent } from './app.component';
import { DiagramBuilderComponent } from './component/diagram-builder/diagram-builder.component';
import { EditorComponent } from './component/editor/editor.component';
import { ToolbarComponent } from './component/toolbar/toolbar.component';
import { ContentComponent } from './component/content/content.component';
import { HeaderComponent } from './component/header/header.component';
import { AbsolutePipe } from './shared/pipe/absolute.pipe';

@NgModule({
  declarations: [
    AppComponent,
    DiagramBuilderComponent,
    EditorComponent,
    ToolbarComponent,
    ContentComponent,
    HeaderComponent,
    AbsolutePipe
  ],
  imports: [
    BrowserModule,
    AppRoutingModule
  ],
  providers: [],
  bootstrap: [AppComponent]
})
export class AppModule { }
