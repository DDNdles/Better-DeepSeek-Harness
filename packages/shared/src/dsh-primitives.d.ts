declare module '@deepseek-ai/dsh-client-ui-primitives' {
  import type * as Native from '#native-primitives';
  import type { ComponentProps, ComponentType } from 'react';
  export * from '#native-primitives';

  type Override<Props, Changes> = Props extends unknown ? Omit<Props, keyof Changes> & Changes : never;
  type Compatible<Component extends React.ElementType, Changes> =
    ComponentType<Override<ComponentProps<Component>, Changes>>;

  export const Button: Compatible<typeof Native.Button, { variant?: Native.ButtonVariant | 'danger' }>;
  export const Modal: Compatible<typeof Native.Modal, { tone?: 'warning' | 'danger' }>;
  export const Checkbox: Compatible<typeof Native.Checkbox, { label?: string }>;
  export const PathLabel: Compatible<typeof Native.PathLabel, { title?: string }>;
  export const MarkdownText: Compatible<typeof Native.MarkdownText, {
    labels?: ComponentProps<typeof Native.MarkdownText>['labels'];
  }>;
  export const Toast: Compatible<typeof Native.Toast, { tone?: 'success' | 'default' | 'warning' | 'error' }>;
  export const MenuItemButton: Compatible<typeof Native.MenuItemButton, { selected?: boolean }>;
  export function SegmentedControl<Value extends string>(
    props: Override<Parameters<typeof Native.SegmentedControl<Value>>[0], { id?: string }>,
  ): ReturnType<typeof Native.SegmentedControl<Value>>;
}
