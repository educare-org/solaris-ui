import { Component } from '@angular/core';
import { bootstrapApplication } from '@angular/platform-browser';
import {
  SolarisIconComponent,
  provideSolarisIconSet,
} from '@solaris-ui/angular';
import {
  SOLARIS_ICON_CHECK,
  SOLARIS_ICON_CHEVRON_DOWN,
  SOLARIS_ICON_CHEVRON_LEFT,
  SOLARIS_ICON_CHEVRON_RIGHT,
  SOLARIS_ICON_CHEVRON_UP,
  SOLARIS_ICON_DANGER,
  SOLARIS_ICON_HEART,
  SOLARIS_ICON_HOME,
  SOLARIS_ICON_INFO,
  SOLARIS_ICON_SEARCH,
  SOLARIS_ICON_SETTINGS,
  SOLARIS_ICON_SUCCESS,
  SOLARIS_ICON_USER,
  SOLARIS_ICON_WARNING,
  SOLARIS_ICON_X,
} from '@educarehq/solaris-ui/icons';

const FIFTEEN = [
  SOLARIS_ICON_CHECK,
  SOLARIS_ICON_X,
  SOLARIS_ICON_CHEVRON_DOWN,
  SOLARIS_ICON_CHEVRON_UP,
  SOLARIS_ICON_CHEVRON_LEFT,
  SOLARIS_ICON_CHEVRON_RIGHT,
  SOLARIS_ICON_INFO,
  SOLARIS_ICON_SUCCESS,
  SOLARIS_ICON_WARNING,
  SOLARIS_ICON_DANGER,
  SOLARIS_ICON_SEARCH,
  SOLARIS_ICON_SETTINGS,
  SOLARIS_ICON_HEART,
  SOLARIS_ICON_HOME,
  SOLARIS_ICON_USER,
];

@Component({
  selector: 'bench-root',
  standalone: true,
  imports: [SolarisIconComponent],
  template: `
    <main data-scenario="b15">
      <h1>Fifteen icons</h1>
      <solaris-icon
        name="search"
        [size]="12"
        [absoluteStrokeWidth]="true"
        data-testid="icon-search-12"
      />
      <solaris-icon
        name="search"
        [size]="24"
        [absoluteStrokeWidth]="true"
        data-testid="icon-search-24"
      />
      <solaris-icon
        name="search"
        [size]="48"
        [absoluteStrokeWidth]="true"
        data-testid="icon-search-48"
      />
      <solaris-icon
        name="settings"
        variant="duotone"
        secondaryColor="#ff0000"
        [secondaryOpacity]="0.5"
        data-testid="icon-settings-duotone"
      />
      <solaris-icon name="check" />
      <solaris-icon name="x" />
      <solaris-icon name="chevron-down" />
      <solaris-icon name="chevron-up" />
      <solaris-icon name="chevron-left" />
      <solaris-icon name="chevron-right" />
      <solaris-icon name="info" />
      <solaris-icon name="success" />
      <solaris-icon name="warning" />
      <solaris-icon name="danger" />
      <solaris-icon name="heart" variant="duotone" />
      <solaris-icon name="home" variant="duotone" />
      <solaris-icon name="user" variant="solid" />
    </main>
  `,
})
class BenchApp {}

bootstrapApplication(BenchApp, {
  providers: [provideSolarisIconSet(FIFTEEN)],
}).catch((err) => console.error(err));
