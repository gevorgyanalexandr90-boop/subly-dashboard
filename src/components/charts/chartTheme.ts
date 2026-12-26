/** Shared Recharts props, so every chart has the same axes, grid and motion. */

export const AXIS_TICK = { fill: 'var(--muted)', fontSize: 12 } as const;

export const X_AXIS = {
  axisLine: { stroke: 'var(--line-strong)' },
  tickLine: false,
  tick: AXIS_TICK,
  tickMargin: 10,
} as const;

export const Y_AXIS = { axisLine: false, tickLine: false, tick: AXIS_TICK, tickCount: 5, width: 'auto' } as const;

export const GRID = { stroke: 'var(--line)', vertical: false } as const;

export const HOVER_CURSOR = { fill: 'var(--hover)' } as const;

export const ANIMATION = { animationDuration: 600, animationEasing: 'ease-out' } as const;

export const MARGIN = { top: 8, right: 8, bottom: 0, left: 0 } as const;
