import type { Meta, StoryObj } from '@storybook/angular';
import { SolarisRadioComponent } from './radio.component';
import { expect } from 'storybook/test';

const meta: Meta<SolarisRadioComponent> = {
  component: SolarisRadioComponent,
  title: 'SolarisRadioComponent',
  render: (args) => ({
    props: args,
    template: `<solaris-radio [label]="radioLabel" [description]="radioDescription" [labelPosition]="labelPosition" [size]="size" [density]="density" />`,
  }),
};
export default meta;

type Story = StoryObj<SolarisRadioComponent>;

export const Primary: Story = {
  args: {},
};

export const Heading: Story = {
  args: {},
  play: async ({ canvas }) => {
    await expect(canvas.getByText(/radio/gi)).toBeTruthy();
  },
};

export const WithDescription: Story = {
  args: { radioLabel: 'Pro', radioDescription: 'For growing teams.' },
};

export const LabelStart: Story = {
  args: { radioLabel: 'Pro', labelPosition: 'start' },
};

export const Sizes: Story = {
  args: { radioLabel: 'Pro', size: 'lg', density: 'comfortable' },
};
