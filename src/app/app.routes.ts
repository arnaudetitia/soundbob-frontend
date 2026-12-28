import { Routes } from '@angular/router';
import { SoundboardPageComponent } from './components/soundboard-page.component/soundboard-page.component';
import { LoginPageComponent } from './components/login-page/login-page.component';
import { roleGuard } from './guards/role.guard';
import { AdminPageComponent } from './components/admin-page/admin-page.component';

export const routes: Routes = [
  { path: '', component: SoundboardPageComponent, canActivate: [roleGuard] },
  { path: 'login', component: LoginPageComponent },
  { path: 'admin', component: AdminPageComponent },
];
