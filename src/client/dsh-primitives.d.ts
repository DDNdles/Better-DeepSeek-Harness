declare module '@deepseek-ai/dsh-client-ui-primitives' {
  import type {
    ButtonHTMLAttributes,
    ForwardRefExoticComponent,
    HTMLAttributes,
    JSX,
    KeyboardEventHandler,
    ReactElement,
    ReactNode,
    RefAttributes,
    RefObject,
  } from 'react';

  export interface IconProps {
    size?: number;
    className?: string;
    'aria-hidden'?: boolean | 'true' | 'false';
  }

  export type IconComponent = (props: IconProps) => JSX.Element;

  export const IconCheckOutlineRegular: IconComponent;
  export const IconChevronDownOutlineRegular: IconComponent;
  export const IconContextInjectionOutlineRegular: IconComponent;
  export const IconCopyOutlineRegular: IconComponent;
  export const IconEditOutlineRegular: IconComponent;
  export const IconFolderOpenOutlineRegular: IconComponent;
  export const IconGlobeOutlineRegular: IconComponent;
  export const IconRefreshOutlineRegular: IconComponent;
  export const IconSaveOutlineRegular: IconComponent;
  export const IconSparkleRegular: IconComponent;
  export const IconTrashOutlineRegular: IconComponent;
  export const IconWarningOutlineRegular: IconComponent;

  export type ButtonVariant = 'primary' | 'ghost' | 'outline' | 'toolbar';

  export const Button: ForwardRefExoticComponent<
    {
      variant?: ButtonVariant;
      size?: 'md' | 'sm';
      icon?: ReactNode;
      className?: string | undefined;
      children?: ReactNode;
    } & ButtonHTMLAttributes<HTMLButtonElement> &
      RefAttributes<HTMLButtonElement>
  >;

  export interface MenuItem {
    id: string;
    label: ReactNode;
    disabled?: boolean;
    shortcut?: {
      keys: readonly string[];
      aria?: string | undefined;
    };
    icon?: ReactNode;
    danger?: boolean;
    submenu?: readonly MenuEntry[];
  }

  export interface MenuSeparator {
    type: 'separator';
    id: string;
  }

  export interface MenuLabel {
    type: 'label';
    id: string;
    text: string;
  }

  export type MenuEntry = MenuItem | MenuSeparator | MenuLabel;

  export function Menu(props: {
    open: boolean;
    anchor: ReactNode;
    items?: readonly MenuEntry[];
    children?: ReactNode;
    selectedId?: string | undefined;
    selectedIds?: readonly string[] | undefined;
    onSelect?: (id: string) => void;
    onClose: () => void;
    align?: 'start' | 'end';
    side?: 'bottom' | 'top' | 'right';
    portal?: boolean;
    dense?: boolean;
    compact?: boolean;
    autoFocus?: boolean;
    selection?: 'check' | 'fill';
    anchorRef?: RefObject<HTMLElement | null> | undefined;
    minWidthFromAnchor?: boolean;
    className?: string | undefined;
    listClassName?: string | undefined;
  }): JSX.Element;

  export function Modal(props: {
    open: boolean;
    onClose: () => void;
    title?: ReactNode;
    closeLabel?: string;
    description?: ReactNode;
    children?: ReactNode;
    footer?: ReactNode;
    className?: string | undefined;
    contentClassName?: string | undefined;
    onKeyDownCapture?: KeyboardEventHandler<HTMLDivElement>;
    headless?: boolean;
    backdropBlur?: boolean;
    shortcutModal?: string;
    tone?: 'default' | 'warning';
  }): JSX.Element | null;

  export function RiskConfirmation(props: {
    open: boolean;
    title: string;
    description?: ReactNode;
    acknowledgeLabel?: string;
    cancelLabel: string;
    closeLabel?: string;
    confirmLabel: string;
    acknowledged?: boolean;
    disabled?: boolean;
    onAcknowledgedChange?: (next: boolean) => void;
    onCancel: () => void;
    onConfirm: () => void;
  }): JSX.Element | null;

  export function Pill(
    props: {
      active?: boolean;
      className?: string | undefined;
      children?: ReactNode;
    } & ButtonHTMLAttributes<HTMLButtonElement>,
  ): JSX.Element;

  export interface SegmentedControlOption<Value extends string = string> {
    value: Value;
    label: string;
    disabled?: boolean;
    title?: string;
  }

  export function SegmentedControl<Value extends string>(props: {
    id: string;
    value: Value;
    options: readonly SegmentedControlOption<Value>[];
    onChange: (next: Value) => void;
    label: string;
    disabled?: boolean;
    className?: string | undefined;
  }): JSX.Element;

  export type TagTone =
    | 'outline'
    | 'solid'
    | 'neutral'
    | 'quiet'
    | 'success'
    | 'info'
    | 'warning'
    | 'danger';

  export function Tag(props: {
    tone?: TagTone;
    className?: string | undefined;
    children?: ReactNode;
  }): JSX.Element;

  export function MarkdownText(props: {
    text: string;
    streaming?: boolean;
    variant?: 'body' | 'compact';
    omitHtml?: boolean;
  }): JSX.Element;

  export function PathLabel(
    props: {
      path: string;
      className?: string | undefined;
    } & HTMLAttributes<HTMLSpanElement>,
  ): JSX.Element;

  export function Tooltip(props: {
    label: ReactNode | (() => ReactNode);
    shortcutKeys?: readonly string[];
    side?: 'top' | 'bottom' | 'left' | 'right';
    align?: 'start' | 'center' | 'end';
    delayMs?: number;
    disabled?: boolean;
    portal?: boolean;
    children: ReactElement;
  }): JSX.Element;

  export function Toast(props: {
    text: string;
    icon?: ReactNode;
    tone?: 'default' | 'success' | 'warning' | 'error';
    holdMs?: number;
    actions?: readonly { label: string; onClick: () => void }[];
    onDone: () => void;
  }): JSX.Element;

  export function writeClipboard(text: string): Promise<boolean>;
}
