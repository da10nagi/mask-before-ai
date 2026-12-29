import type { MaskEntry } from "../lib/mask";
import type { Messages } from "../lib/messages";
import { Button } from "./Button";

type EntryListProps = {
  entries: MaskEntry[];
  t: Messages;
  onRemove: (placeholder: string) => void;
};

// 対応表の一覧。1件ずつ取り消せる
export function EntryList({ entries, t, onRemove }: EntryListProps) {
  if (entries.length === 0) {
    return <p className="text-sm text-gray-600">{t.noEntries}</p>;
  }

  return (
    <ul className="divide-y divide-gray-300 rounded-lg border border-gray-300">
      {entries.map((entry) => (
        <li key={entry.placeholder} className="flex items-center gap-3 px-3 py-2 text-sm">
          <div className="min-w-0 flex-1">
            <p className="text-xs text-gray-600">
              {t.entryHeading(entry.placeholder, t.types[entry.type])}
            </p>
            <p className="whitespace-pre-wrap break-words">
              <span aria-hidden="true" className="text-gray-500">← </span>
              {entry.original}
            </p>
          </div>
          <Button
            ariaLabel={t.removeLabel(entry.placeholder, entry.original)}
            onClick={() => onRemove(entry.placeholder)}
          >
            {t.remove}
          </Button>
        </li>
      ))}
    </ul>
  );
}
