import type { MaskEntry, MaskType } from "../lib/mask";
import { Button } from "./Button";

type EntryListProps = {
  entries: MaskEntry[];
  typeLabels: Record<MaskType, string>;
  onRemove: (placeholder: string) => void;
};

// 対応表の一覧。1件ずつ取り消せる
export function EntryList({ entries, typeLabels, onRemove }: EntryListProps) {
  if (entries.length === 0) {
    return <p className="text-sm text-gray-600">まだ登録がありません。</p>;
  }

  return (
    <ul className="divide-y divide-gray-300 rounded-lg border border-gray-300">
      {entries.map((entry) => (
        <li key={entry.placeholder} className="flex items-center gap-3 px-3 py-2 text-sm">
          <div className="min-w-0 flex-1">
            <p className="text-xs text-gray-600">
              {entry.placeholder}・{typeLabels[entry.type]}
            </p>
            <p className="whitespace-pre-wrap break-words">
              <span aria-hidden="true" className="text-gray-500">← </span>
              {entry.original}
            </p>
          </div>
          <Button
            ariaLabel={`${entry.placeholder} ${entry.original} を削除`}
            onClick={() => onRemove(entry.placeholder)}
          >
            削除
          </Button>
        </li>
      ))}
    </ul>
  );
}
