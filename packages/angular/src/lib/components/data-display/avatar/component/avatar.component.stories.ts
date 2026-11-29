import type { Meta, StoryObj } from '@storybook/angular';
import { expect } from 'storybook/test';
import { SolarisAvatarComponent } from './avatar.component';

const meta: Meta<SolarisAvatarComponent> = {
  component: SolarisAvatarComponent,
  title: 'SolarisAvatarComponent',
};
export default meta;

type Story = StoryObj<SolarisAvatarComponent>;

export const Primary: Story = {
  args: {},
};

export const Heading: Story = {
  args: {
    name: 'Amelia Davis',
  },
  play: async ({ canvas }) => {
    await expect(canvas.getByText(/AD/gi)).toBeTruthy();
  },
};

export const Generative: Story = {
  args: {
    name: 'Amelia Davis',
    userId: 'user-amelia',
  },
};

export const Photo: Story = {
  args: {
    src: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=128',
    name: 'Amelia Davis',
  },
};

export const Status: Story = {
  args: {
    name: 'Amelia Davis',
    status: 'online',
    showStatus: true,
  },
};

export const Dnd: Story = {
  args: {
    name: 'Amelia Davis',
    status: 'dnd',
    showStatus: true,
  },
};

export const OffHours: Story = {
  args: {
    name: 'Amelia Davis',
    status: 'online',
    showStatus: true,
    offHoursOverride: true,
  },
};

export const Count: Story = {
  args: {
    name: 'Amelia Davis',
    count: 3,
  },
};

export const CountCapped: Story = {
  args: {
    name: 'Amelia Davis',
    count: 103,
  },
};

export const Verified: Story = {
  args: {
    name: 'Amelia Davis',
    verified: true,
  },
};

export const Loading: Story = {
  args: {
    name: 'Amelia Davis',
    loading: true,
  },
};

export const Active: Story = {
  args: {
    name: 'Amelia Davis',
    active: true,
  },
};

export const Empty: Story = {
  args: {
    empty: true,
    emptyAriaLabel: 'Add member',
  },
};
