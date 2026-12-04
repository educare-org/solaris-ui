import type { Meta, StoryObj } from '@storybook/angular';
import { SolarisSegmentedControlComponent } from './segmented-control.component';
import { expect } from 'storybook/test';

const meta: Meta<SolarisSegmentedControlComponent> = {
  component: SolarisSegmentedControlComponent,
  title: 'SolarisSegmentedControlComponent',
  render: (args) => ({
    props: args,
    template: `
      <solaris-segmented-control
        [size]="size"
        [density]="density"
        [appearance]="appearance"
        [distribution]="distribution"
        [value]="value"
      >
        <solaris-segmented-item value="monthly" label="Mensal" />
        <solaris-segmented-item value="yearly" label="Anual" />
      </solaris-segmented-control>
    `,
  }),
};
export default meta;

type Story = StoryObj<SolarisSegmentedControlComponent>;

export const Primary: Story = {
  args: {},
};

export const Heading: Story = {
  args: {},
  play: async ({ canvas }) => {
    await expect(canvas.getByText(/segmented-control/gi)).toBeTruthy();
  },
};

export const Small: Story = {
  args: { size: 'sm', value: 'monthly' },
};

export const Medium: Story = {
  args: { size: 'md', value: 'monthly' },
};

export const Large: Story = {
  args: { size: 'lg', value: 'monthly' },
};

export const Plain: Story = {
  args: { appearance: 'plain', value: 'monthly' },
  play: async ({ canvasElement }) => {
    const host = canvasElement.querySelector(
      'solaris-segmented-control',
    ) as HTMLElement;
    await expect(host?.getAttribute('data-appearance')).toBe('plain');
  },
};

export const Intrinsic: Story = {
  args: { distribution: 'intrinsic', value: 'monthly' },
  play: async ({ canvasElement }) => {
    const host = canvasElement.querySelector(
      'solaris-segmented-control',
    ) as HTMLElement;
    await expect(host?.getAttribute('data-distribution')).toBe('intrinsic');
  },
};

export const Uniform: Story = {
  args: { distribution: 'uniform', value: 'monthly' },
  play: async ({ canvasElement }) => {
    const host = canvasElement.querySelector(
      'solaris-segmented-control',
    ) as HTMLElement;
    await expect(host?.getAttribute('data-distribution')).toBe('uniform');
  },
};

export const Stretch: Story = {
  args: { distribution: 'stretch', value: 'monthly' },
  play: async ({ canvasElement }) => {
    const host = canvasElement.querySelector(
      'solaris-segmented-control',
    ) as HTMLElement;
    await expect(host?.getAttribute('data-distribution')).toBe('stretch');
  },
};
