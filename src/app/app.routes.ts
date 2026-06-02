import { Routes } from '@angular/router';
import { DevicesPageComponent } from './pages/devices-page/devices-page.component';

export const routes: Routes = [
  { path: '', component: DevicesPageComponent },
  { path: '**', redirectTo: '' },
];
