declare module '@deepseek-ai/dsh-client-ui-primitives' {
  import type {
    ButtonHTMLAttributes,
    ComponentType,
    InputHTMLAttributes,
    KeyboardEventHandler,
    ReactNode,
  } from 'react';

  interface IconProps {
    size?: number;
    className?: string;
    'aria-hidden'?: boolean;
  }

  export const IconArchiveOutlineRegular: ComponentType<IconProps>;
  export const IconChevronDownOutlineRegular: ComponentType<IconProps>;
  export const IconFolderCloseRegular: ComponentType<IconProps>;
  export const IconFolderOpenOutlineRegular: ComponentType<IconProps>;
  export const IconSearchOutlineRegular: ComponentType<IconProps>;
  export const IconTrashOutlineRegular: ComponentType<IconProps>;

  export const Button: ComponentType<ButtonHTMLAttributes<HTMLButtonElement> & {
    size?: 'sm' | 'md';
    variant?: 'primary' | 'outline' | 'ghost' | 'toolbar' | 'danger';
    icon?: ReactNode;
  }>;

  export const Input: ComponentType<InputHTMLAttributes<HTMLInputElement> & { icon?: ReactNode }>;

  export function Checkbox(props: {
    checked: boolean;
    onChange: (next: boolean) => void;
    label?: ReactNode;
    disabled?: boolean;
    title?: string | undefined;
    className?: string | undefined;
  }): ReactNode;

  export function Modal(props: {
    open: boolean;
    onClose: () => void;
    title: ReactNode;
    closeLabel: string;
    description?: ReactNode;
    children?: ReactNode;
    footer?: ReactNode;
    className?: string;
    contentClassName?: string;
    onKeyDownCapture?: KeyboardEventHandler<HTMLDivElement>;
    tone?: 'default' | 'warning' | 'danger';
  }): ReactNode;

  export const Tag: ComponentType<{
    tone?: 'outline' | 'solid' | 'neutral' | 'quiet' | 'success' | 'info' | 'warning' | 'danger';
    className?: string;
    children: ReactNode;
  }>;

  export function SegmentedControl<T extends string>(props: {
    id: string;
    value: T;
    options: readonly { value: T; label: string }[];
    onChange: (value: T) => void;
    label: string;
  }): ReactNode;
}
