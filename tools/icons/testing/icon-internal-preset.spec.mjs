import fs from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';

const WORKSPACE = process.cwd();
const ANGULAR_LIB = path.join(WORKSPACE, 'packages', 'angular', 'src', 'lib');
const PRESET_FILE = path.join(
  WORKSPACE,
  'packages',
  'angular',
  'icons',
  'src',
  'presets.ts',
);
const GENERATED_ICONS_DIR = path.join(
  WORKSPACE,
  'packages',
  'angular',
  'icons',
  'src',
  'generated',
  'icons',
);

const GROUP_TO_HTML = {
  SOLARIS_CHART_SHELL_ICONS: [
    'components/data-display/charts/chart-shell/component/chart-shell.component.html',
  ],
  SOLARIS_CODE_BLOCK_ICONS: [
    'components/data-display/code-block/component/code-block.component.html',
  ],
  SOLARIS_RECORD_GRID_ICONS: [
    'components/data-display/record-grid/component/record-grid.component.html',
  ],
  SOLARIS_TABLE_ICONS: [
    'components/data-display/table/component/table.component.html',
  ],
  SOLARIS_COLUMN_MANAGER_ICONS: [
    'components/data-display/table-filter/component/column-manager/column-manager.component.html',
  ],
  SOLARIS_TABLE_TOOLBAR_ICONS: [
    'components/data-display/table-filter/component/table-toolbar/table-toolbar.component.html',
  ],
  SOLARIS_ALERT_ICONS: [
    'components/feedback/alert/component/alert.component.html',
  ],
  SOLARIS_TOAST_ICONS: [
    'components/feedback/toast/component/toast.component.html',
  ],
  SOLARIS_CALENDAR_ICONS: [
    'components/forms/date/component/calendar.component.html',
  ],
  SOLARIS_DATE_PICKER_ICONS: [
    'components/forms/date-picker/component/date-picker.component.html',
    'components/forms/date-range-picker/component/date-range-picker.component.html',
  ],
  SOLARIS_EMAIL_FIELD_ICONS: [
    'components/forms/email-field/component/email-field.component.html',
  ],
  SOLARIS_FILE_LIST_ITEM_ICONS: [
    'components/forms/file-upload/component/file-list-item.component.html',
  ],
  SOLARIS_FILE_UPLOAD_ICONS: [
    'components/forms/file-upload/component/file-upload.component.html',
  ],
  SOLARIS_IMAGE_EDITOR_ICONS: [
    'components/forms/file-upload/component/image-editor.component.html',
  ],
  SOLARIS_MULTI_SELECT_ICONS: [
    'components/forms/multi-select/component/multi-select.component.html',
  ],
  SOLARIS_OPTION_ICONS: [
    'components/forms/option/component/option.component.html',
  ],
  SOLARIS_COUNTRY_LIST_ICONS: [
    'components/forms/phone-field/component/country-list.component.html',
  ],
  SOLARIS_PHONE_FIELD_ICONS: [
    'components/forms/phone-field/component/phone-field.component.html',
  ],
  SOLARIS_CODE_PANEL_ICONS: [
    'components/forms/rich-text-editor/component/code-panel/code-panel.component.html',
  ],
  SOLARIS_IMAGE_PANEL_ICONS: [
    'components/forms/rich-text-editor/component/image-panel/image-panel.component.html',
  ],
  SOLARIS_RICH_TEXT_EDITOR_ICONS: [
    'components/forms/rich-text-editor/component/rich-text-editor.component.html',
  ],
  SOLARIS_RICH_TEXT_TOOLBAR_ICONS: [
    'components/forms/rich-text-editor/component/toolbar/toolbar.component.html',
  ],
  SOLARIS_SELECT_ICONS: [
    'components/forms/select/component/select.component.html',
  ],
  SOLARIS_CAROUSEL_ICONS: [
    'components/interaction/carousel/content-carousel/component/content-carousel.component.html',
    'components/interaction/carousel/media-carousel/component/media-carousel.component.html',
  ],
  SOLARIS_DROPDOWN_ITEM_ICONS: [
    'components/interaction/dropdown-menu/component/dropdown-menu-item.component.html',
  ],
  SOLARIS_DROPDOWN_SUBMENU_ICONS: [
    'components/interaction/dropdown-menu/component/dropdown-submenu-trigger.component.html',
  ],
  SOLARIS_TOOLTIP_PANEL_ICONS: [
    'components/interaction/tooltip/component/tooltip-panel.component.html',
  ],
  SOLARIS_BREADCRUMB_ICONS: [
    'components/navigation/breadcrumb/component/breadcrumb.component.html',
  ],
  SOLARIS_EDITABLE_TABS_ICONS: [
    'components/navigation/editable-tabs/component/editable-tabs.component.html',
  ],
  SOLARIS_PAGINATION_ICONS: [
    'components/navigation/pagination/component/pagination.component.html',
  ],
  SOLARIS_STEPPER_ICONS: [
    'components/navigation/stepper/components/root/component/stepper.component.html',
  ],
  SOLARIS_DIALOG_BREADCRUMB_ICONS: [
    'components/overlay/dialog/components/breadcrumb/component/dialog-breadcrumb.component.html',
  ],
  SOLARIS_DIALOG_CONTAINER_ICONS: [
    'components/overlay/dialog/components/container/component/dialog-container.component.html',
  ],
  SOLARIS_DIALOG_HEADER_ICONS: [
    'components/overlay/dialog/components/header/component/dialog-header.component.html',
  ],
  SOLARIS_DIALOG_NAV_ICONS: [
    'components/overlay/dialog/components/nav/component/dialog-nav.component.html',
  ],
  SOLARIS_EVENT_EDITOR_TIMEZONE_ICONS: [
    'components/scheduling/calendar/event-editor/component/event-editor-timezone-dialog.component.html',
  ],
  SOLARIS_EVENT_EDITOR_ICONS: [
    'components/scheduling/calendar/event-editor/component/event-editor.component.html',
  ],
  SOLARIS_SCHEDULE_VIEW_ICONS: [
    'components/scheduling/calendar/schedule-view/component/schedule-view.component.html',
  ],
  SOLARIS_CALENDAR_SHELL_ICONS: [
    'components/scheduling/calendar/shell/component/shell.component.html',
  ],
  SOLARIS_COLLAPSIBLE_ICONS: [
    'components/interaction/collapsible/component/collapsible.component.html',
  ],
};

/**
 * @param {string} relativeHtml
 * @returns {Set<string>}
 */
function staticTemplateNames(relativeHtml) {
  const raw = fs.readFileSync(path.join(ANGULAR_LIB, relativeHtml), 'utf-8');
  const names = new Set();
  const re = /<solaris-icon[^>]*name="([a-z0-9-]+)"/g;
  let match;
  while ((match = re.exec(raw))) names.add(match[1]);
  return names;
}

function parsePreset() {
  const raw = fs.readFileSync(PRESET_FILE, 'utf-8');
  const importByConst = new Map();
  const barrelImport = raw.match(
    /import\s*\{([\s\S]*?)\}\s*from\s*'\.\/generated\/icons';/,
  );
  if (!barrelImport) throw new Error('preset barrel import not found');
  for (const match of barrelImport[1].matchAll(/([A-Z0-9_]+)/g)) {
    const exportName = match[1];
    const file = exportName
      .replace(/^SOLARIS_ICON_/, '')
      .toLowerCase()
      .replace(/_/g, '-');
    importByConst.set(exportName, file);
  }
  const groups = new Map();
  for (const match of raw.matchAll(
    /export const ([A-Z0-9_]+): readonly SolarisIconRenderConcept\[\] =\s*\[([\s\S]*?)\];/g,
  )) {
    const members = [...match[2].matchAll(/([A-Z0-9_]+)/g)].map((m) => m[1]);
    groups.set(match[1], members);
  }
  return { importByConst, groups };
}

describe('internal icon presets', () => {
  it('references only generated per-concept modules that exist on disk', () => {
    const { importByConst } = parsePreset();
    expect(importByConst.size).toBeGreaterThan(40);
    for (const [name, file] of importByConst) {
      expect(
        fs.existsSync(path.join(GENERATED_ICONS_DIR, `${file}.ts`)),
        `${name} -> ${file}.ts`,
      ).toBe(true);
    }
  });

  it('covers every static internal icon without drift', () => {
    const { importByConst, groups } = parsePreset();
    const constToName =
      /**
       * @param {string} identifier
       * @returns {string}
       */
      (identifier) => {
        const file = importByConst.get(identifier);
        expect(file, `unknown preset member ${identifier}`).toBeDefined();
        return file;
      };
    for (const [group, htmlFiles] of Object.entries(GROUP_TO_HTML)) {
      const members = groups.get(group);
      expect(members, `missing preset group ${group}`).toBeDefined();
      const provided = new Set(members.map(constToName));
      const required = new Set();
      for (const html of htmlFiles) {
        for (const name of staticTemplateNames(html)) required.add(name);
      }
      if (group === 'SOLARIS_COLLAPSIBLE_ICONS') {
        expect([...provided].includes('chevron-down')).toBe(true);
        const componentTs = path.join(
          ANGULAR_LIB,
          'components/interaction/collapsible/component/collapsible.component.ts',
        );
        expect(fs.readFileSync(componentTs, 'utf-8')).toContain(
          `'chevron-down'`,
        );
        continue;
      }
      expect(required.size, `${group} has no static icons`).toBeGreaterThan(0);
      for (const name of required) {
        expect(
          [...provided].includes(name),
          `${group} is missing static icon "${name}"`,
        ).toBe(true);
      }
    }
  });

  it('keeps fixed dynamic icon mappings inside their presets', () => {
    const { importByConst, groups } = parsePreset();
    const provided =
      /**
       * @param {string} group
       * @returns {Set<string>}
       */
      (group) =>
        new Set(
          (groups.get(group) ?? []).map(
            /** @param {string} id @returns {string} */
            (id) => importByConst.get(id),
          ),
        );
    for (const name of ['info', 'success', 'warning', 'danger']) {
      expect(provided('SOLARIS_ALERT_ICONS').has(name)).toBe(true);
      expect(provided('SOLARIS_TOAST_ICONS').has(name)).toBe(true);
    }
    expect(provided('SOLARIS_TOAST_ICONS').has('loader')).toBe(true);
    for (const name of ['slash', 'chevron-right', 'dot']) {
      expect(provided('SOLARIS_BREADCRUMB_ICONS').has(name)).toBe(true);
    }
    for (const name of [
      'angular',
      'bash',
      'html',
      'java',
      'javascript',
      'json',
      'powershell',
      'scss',
      'shell',
      'typescript',
      'cli',
    ]) {
      expect(
        provided('SOLARIS_CODE_BLOCK_LANGUAGE_ICONS').has(name),
        `code-block language preset is missing "${name}"`,
      ).toBe(true);
    }
  });
});
