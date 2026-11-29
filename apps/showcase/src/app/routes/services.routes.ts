import { Route } from '@angular/router';

export const servicesRoutes: Route[] = [
  {
    path: 'services',
    children: [
      {
        path: 'dialog',
        loadComponent: () =>
          import(
            '../pages/overlay/dialog/component/dialog-showcase.component'
          ).then((m) => m.DialogShowcaseComponent),
      },
      {
        path: 'toast',
        loadComponent: () =>
          import('../pages/feedback/toast/component/toast-showcase').then(
            (m) => m.ToastShowcasePage,
          ),
      },
      {
        path: 'translate',
        loadComponent: () =>
          import(
            '../pages/services/translate/component/translate-showcase'
          ).then((m) => m.TranslateShowcasePage),
      },
    ],
  },
];
