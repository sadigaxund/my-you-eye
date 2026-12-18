import type { ReactNode } from "react";
import { Button } from "../../button";
import { Input } from "../../input";

export interface KeyValueRowViewProps {
  rowKey: string;
  index: number;
  name: string;
  value: string;
  /** The value is stored elsewhere: it is never rendered, an empty field keeps it. */
  saved: boolean;
  secret: boolean;
  /** Another row has the same name (only set when the editor flags duplicates). */
  duplicate: boolean;
  disabled?: boolean;
  nameLabel: string;
  valueLabel: string;
  removeLabel: string;
  savedLabel: string;
  removeIcon: ReactNode;
  onName: (name: string) => void;
  onValue: (value: string) => void;
  onRemove: () => void;
}

/** Text that must not be completed, corrected or offered to a password manager. */
const PLAIN = { autoCapitalize: "none", autoCorrect: "off", spellCheck: false } as const;

/** One name / value row of a KeyValueEditor. Internal. The two fields sit side by side from the
 *  editor's own `@md` width up and stack below it; the remove button is centred on the first field. */
export function KeyValueRowView({
  rowKey, index, name, value, saved, secret, duplicate, disabled, nameLabel, valueLabel, removeLabel, savedLabel, removeIcon, onName, onValue, onRemove,
}: KeyValueRowViewProps) {
  return (
    <div data-kv-row={rowKey} className="flex min-w-0 items-start gap-2">
      <div className="grid min-w-0 flex-1 gap-2 @md/kv:grid-cols-2">
        <Input
          size="sm"
          className="font-mono"
          aria-label={nameLabel}
          placeholder={nameLabel}
          value={name}
          invalid={duplicate || undefined}
          disabled={disabled}
          autoComplete="off"
          {...PLAIN}
          onChange={(e) => onName(e.target.value)}
        />
        <Input
          size="sm"
          className="font-mono"
          aria-label={valueLabel}
          placeholder={saved && secret ? savedLabel : valueLabel}
          type={secret ? "password" : "text"}
          value={value}
          disabled={disabled}
          // "new-password" is the form of "off" that password managers honour; they ignore "off" on a password field.
          autoComplete={secret ? "new-password" : "off"}
          data-1p-ignore={secret ? "" : undefined}
          data-lpignore={secret ? "true" : undefined}
          {...PLAIN}
          onChange={(e) => onValue(e.target.value)}
        />
      </div>
      {/* mt-1: the 24px icon button is centred on the 32px first field. */}
      <Button
        type="button"
        variant="ghost"
        size="icon-sm"
        className="mt-1 shrink-0"
        aria-label={`${removeLabel} ${name || index + 1}`}
        title={`${removeLabel} ${name || index + 1}`}
        disabled={disabled}
        onClick={onRemove}
      >
        {removeIcon}
      </Button>
    </div>
  );
}
