import { NgModule } from '@angular/core';
import { RouterModule } from '@angular/router';
import { SharedModule } from '../../shared/shared.module';
import { LandingPageComponent } from './pages/landing-page/landing-page.component';

@NgModule({
  declarations: [LandingPageComponent],
  imports: [SharedModule, RouterModule.forChild([{ path: '', component: LandingPageComponent }])],
})
export class LandingModule {}
