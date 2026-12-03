import { Route } from '@angular/router';

import { gettingStartedRoutes } from './routes/getting-started.routes';
import { servicesRoutes } from './routes/services.routes';
import { schedulingRoutes } from './routes/scheduling.routes';
import { dataDisplayRoutes } from './routes/data-display.routes';
import { interactionRoutes } from './routes/interaction.routes';
import { navigationRoutes } from './routes/navigation.routes';
import { feedbackRoutes } from './routes/feedback.routes';
import { actionsRoutes } from './routes/actions.routes';
import { contentRoutes } from './routes/content.routes';
import { overlayRoutes } from './routes/overlay.routes';
import { formsRoutes } from './routes/forms.routes';
import { iconsRoutes } from './routes/icons.routes';
import { motionRoutes } from './routes/motion.routes';

export const appRoutes: Route[] = [
  { path: '', pathMatch: 'full', redirectTo: '/introduction' },
  ...gettingStartedRoutes,
  ...servicesRoutes,
  ...interactionRoutes,
  ...dataDisplayRoutes,
  ...navigationRoutes,
  ...feedbackRoutes,
  ...actionsRoutes,
  ...contentRoutes,
  ...overlayRoutes,
  ...formsRoutes,
  ...iconsRoutes,
  ...schedulingRoutes,
  ...motionRoutes,
];
