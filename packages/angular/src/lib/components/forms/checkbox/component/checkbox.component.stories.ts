import type { Meta, StoryObj } from '@storybook/angular';
import { SolarisCheckboxComponent } from './checkbox.component';
import { expect } from 'storybook/test';

const meta: Meta<SolarisCheckboxComponent> = {
  component: SolarisCheckboxComponent,
  title: 'SolarisCheckboxComponent',
  render: (args) => ({
    props: args,
    template: `<solaris-checkbox [label]="checkboxLabel" [indeterminate]="indeterminate" [required]="requiredInput" [size]="size" [density]="density" />`,
  }),
};
export default meta;

type Story = StoryObj<SolarisCheckboxComponent>;

export const Primary: Story = {
  args: {},
};

export const Heading: Story = {
  args: {},
  play: async ({ canvas }) => {
    await expect(canvas.getByText(/checkbox/gi)).toBeTruthy();
  },
};

export const Indeterminate: Story = {
  args: { checkboxLabel: 'Select all', indeterminate: true },
};

export const Required: Story = {
  args: { checkboxLabel: 'Accept terms', requiredInput: true },
};

export const Sizes: Story = {
  args: { checkboxLabel: 'Option', size: 'lg', density: 'comfortable' },
};
