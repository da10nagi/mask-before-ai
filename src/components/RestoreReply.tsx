import { restoreText, splitByPlaceholders, type MaskEntry } from "../lib/mask";
import type { Messages } from "../lib/messages";
import { CopyButton } from "./CopyButton";

type RestoreReplyProps = {
  reply: string;
  onReplyChange: (reply: string) => void;
  entries: MaskEntry[];
  t: Messages;
};

// 復元画面の中身。AIの回答を貼ると、プレースホルダを原文に戻して表示する
export function RestoreReply({ reply, onReplyChange, entries, t }: RestoreReplyProps) {
  const parts = splitByPlaceholders(reply, entries);
  const unknowns = [
    ...new Set(parts.filter((part) => part.kind === "unknown").map((part) => part.text)),
  ];

  return (
    <>
      <p id="restore-guide" className="text-sm text-gray-600">{t.restoreGuide}</p>
      <label htmlFor="ai-reply" className="text-sm font-bold">{t.reply}</label>
      <textarea
        id="ai-reply"
        aria-describedby="restore-guide"
        className="field-sizing-content max-h-48 min-h-28 w-full rounded-lg border-2 border-black p-3 outline-none"
        value={reply}
        onChange={(event) => onReplyChange(event.target.value)}
        placeholder={t.replyPlaceholder}
        rows={5}
        // 画面を開いたらすぐ貼れるように、この欄へフォーカスを移す
        autoFocus
      />
      <p role="status" className="break-words text-xs text-gray-600 empty:hidden">
        {unknowns.length > 0 && t.notRestored(unknowns.join(" "))}
      </p>
      {reply.trim() && (
        <>
          <h2 id="restored-label" className="text-sm font-bold">{t.restored}</h2>
          <div
            tabIndex={0}
            role="region"
            aria-labelledby="restored-label"
            className="max-h-60 overflow-y-auto whitespace-pre-wrap break-words rounded-lg border border-gray-300 p-3 leading-relaxed"
          >
            {parts.map((part, index) =>
              part.kind === "restored" ? (
                <mark key={index} className="rounded-sm bg-gray-300 text-black">{part.text}</mark>
              ) : (
                part.text
              )
            )}
          </div>
          <CopyButton text={restoreText(reply, entries)} t={t} />
        </>
      )}
    </>
  );
}
