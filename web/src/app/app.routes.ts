import { Routes } from '@angular/router';
import { HomeComponent } from './pages/home/home.component';
import { TrainingComponent } from './pages/training/training.component';
import { RegisterComponent } from './pages/register/register.component';
import { LoginComponent } from './pages/login/login.component';
import { AnnouncementDetailComponent } from './pages/announcement-detail/announcement-detail.component';
import { AddAnnouncementComponent } from './pages/add-announcement/add-announcement.component';
import { roleGuard } from './core/guards/role.guard';

export const routes: Routes = [
  { path: '', component: HomeComponent },
  { path: 'entrainements', component: TrainingComponent },
  { path: 'inscription', component: RegisterComponent },
  { path: 'connexion', component: LoginComponent },
  { path: 'annonces/ajouter', component: AddAnnouncementComponent, canActivate: [roleGuard], data: { roles: ['ADMIN', 'STAFF']} },
  { path: 'annonces/:id', component: AnnouncementDetailComponent },
  { path: '**', redirectTo: '' }
];
