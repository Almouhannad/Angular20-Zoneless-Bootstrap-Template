import { Routes } from '@angular/router';
import { NotFoundPageComponent } from '../pages/not-found/not-found';

export const routes: Routes = [{ path: '**', component: NotFoundPageComponent }];
