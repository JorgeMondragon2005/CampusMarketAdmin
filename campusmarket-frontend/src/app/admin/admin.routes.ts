import { Routes } from '@angular/router';
import { AdminLayoutComponent } from './admin-layout/admin-layout.component';
import { DashboardComponent } from './dashboard/dashboard.component';
import { UserListComponent } from './user-list/user-list.component';
import { UserProfileAdminComponent } from './user-profile/user-profile.component';

import { ReportsComponent } from './reports/reports.component';
import { RatingsComponent } from './ratings/ratings.component';

export const ADMIN_ROUTES: Routes = [
    {
        path: '',
        component: AdminLayoutComponent,
        children: [
            { path: '', redirectTo: 'dashboard', pathMatch: 'full' },
            { path: 'dashboard', component: DashboardComponent },
            { path: 'users', component: UserListComponent },
            { path: 'users/:id', component: UserProfileAdminComponent },
            { path: 'reports', component: ReportsComponent },
            { path: 'ratings', component: RatingsComponent }
        ]
    }
];
