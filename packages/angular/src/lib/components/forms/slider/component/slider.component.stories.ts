import type { Meta, StoryObj } from '@storybook/angular';
import { SolarisSliderComponent } from './slider.component';

const meta: Meta<SolarisSliderComponent> = {
  component: SolarisSliderComponent,
  title: 'SolarisSliderComponent',
  render: (args) => ({
    props: args,
    template: `<solaris-slider [label]="sliderLabel" [value]="value" [min]="min" [max]="max" [orientation]="orientation" [appearance]="appearance ?? 'default'" [showTicks]="showTicks" [tickStep]="tickStep" [scale]="scale" [tickValues]="tickValues" [zones]="zones" [distribution]="distribution" [showMinMax]="showMinMax" [startIcon]="startIcon" [endIcon]="endIcon" [thumbIcon]="thumbIcon" [valueDisplay]="valueDisplay" />`,
  }),
};
export default meta;

type Story = StoryObj<SolarisSliderComponent>;

export const Single: Story = {
  args: {
    sliderLabel: 'Volume',
    value: 50,
  },
};

export const Ticks: Story = {
  args: {
    sliderLabel: 'Brightness',
    value: 50,
    showTicks: true,
    tickStep: 10,
  },
};

export const Vertical: Story = {
  args: {
    sliderLabel: 'Balance',
    value: 30,
    orientation: 'vertical',
  },
};

export const Icons: Story = {
  args: {
    sliderLabel: 'Volume',
    value: 70,
    startIcon: 'minus',
    endIcon: 'plus',
    thumbIcon: 'grip-vertical',
  },
};

export const Tooltip: Story = {
  args: {
    sliderLabel: 'Opacity',
    value: 80,
    valueDisplay: 'tooltip',
  },
};

export const MinMax: Story = {
  args: {
    sliderLabel: 'Volume',
    value: 50,
    showMinMax: true,
  },
};

export const Log: Story = {
  args: {
    sliderLabel: 'Frequency',
    min: 20,
    max: 20000,
    value: 1000,
    scale: { kind: 'log' },
    showTicks: true,
    tickValues: [20, 50, 100, 200, 500, 1000, 2000, 5000, 10000, 20000],
  },
};

export const Zones: Story = {
  args: {
    sliderLabel: 'Risk',
    value: 70,
    zones: [
      { from: 0, to: 33, color: 'success' },
      { from: 33, to: 66, color: 'warning' },
      { from: 66, to: 100, color: 'danger' },
    ],
  },
};

export const Distribution: Story = {
  args: {
    sliderLabel: 'Price',
    value: 50,
    distribution: [2, 5, 9, 7, 3],
  },
};

export const Surface: Story = {
  args: {
    sliderLabel: 'Volume',
    value: 50,
    appearance: 'surface',
  },
};

export const SurfaceSmall: Story = {
  args: {
    sliderLabel: 'Elapsed',
    value: 37,
    appearance: 'surface',
    size: 'sm',
    valueDisplay: 'none',
  },
};

export const SurfaceVertical: Story = {
  args: {
    sliderLabel: 'Balance',
    value: 30,
    appearance: 'surface',
    orientation: 'vertical',
  },
};
