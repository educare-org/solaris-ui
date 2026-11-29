import { Route } from '@angular/router';

export const overlayRoutes: Route[] = [
  {
    path: 'overlay/dialog',
    redirectTo: '/services/dialog',
    pathMatch: 'full',
  },
];
