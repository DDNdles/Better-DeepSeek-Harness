import { captureSelectedMessageExcerpt } from './SelectionPill.js';

export interface SideQuestionSelectionActionProps {
  readonly sessionId: string;
  readonly readText: () => string | null;
  readonly clearSelection: () => void;
  readonly dismiss: () => void;
  readonly onSideQuestion: (quote: string, excerpt?: string) => void;
}

export function SideQuestionSelectionAction({
  sessionId, readText, clearSelection, dismiss, onSideQuestion, t,
}: any) {
  return (
    <button
      type="button"
      className="dsq-selection-action"
      data-action="side-question"
      aria-label={t('pill.sideQuestion')}
      onPointerDown={(event) => event.preventDefault()}
      onClick={() => {
        const quote = readText()?.trim();
        if (!quote) {
          dismiss();
          return;
        }
        onSideQuestion(quote, captureSelectedMessageExcerpt());
        clearSelection();
        dismiss();
      }}
    >
      {t('pill.sideQuestion')}
    </button>
  );
}
