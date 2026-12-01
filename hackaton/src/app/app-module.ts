import { HTTP_INTERCEPTORS, provideHttpClient, withInterceptorsFromDi } from '@angular/common/http';
import { NgModule } from '@angular/core';
import { BrowserModule } from '@angular/platform-browser';
import { AppRoutingModule } from './app-routing-module';
import { App } from './app';
import { MainLayoutComponent } from './core/layouts/main-layout/main-layout.component';
import { HttpErrorInterceptor } from './core/interceptors/http-error.interceptor';
import { SharedModule } from './shared/shared.module';

@NgModule({
  declarations: [App, MainLayoutComponent],
  imports: [
    BrowserModule,
    AppRoutingModule,
    SharedModule,
  ],
  providers: [
    provideHttpClient(withInterceptorsFromDi()),
    { provide: HTTP_INTERCEPTORS, useClass: HttpErrorInterceptor, multi: true },
  ],
  bootstrap: [App]
})
export class AppModule { }
