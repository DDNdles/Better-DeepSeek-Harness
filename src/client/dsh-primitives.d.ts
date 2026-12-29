declare module '@deepseek-ai/dsh-client-ui-primitives' {
  import type { JSX } from 'react';

  export function Switch(props: {
    checked: boolean;
    onChange: (next: boolean) => void;
    label: string;
    disabled?: boolean;
    title?: string | undefined;
    className?: string | undefined;
  }): JSX.Element;
}
