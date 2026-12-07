import { Route } from '@angular/router';

export const motionRoutes: Route[] = [
  {
    path: 'motion',
    children: [
      {
        path: 'lab',
        loadComponent: () =>
          import('../pages/motion-lab/component/motion-lab').then(
            (m) => m.MotionLabPage,
          ),
      },
    ],
  },
];
