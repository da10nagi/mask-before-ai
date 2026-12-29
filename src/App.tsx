import { useEffect, useState } from "react";
import { Button } from "./components/Button";
import { ConfirmDialog } from "./components/ConfirmDialog";
import { CopyButton } from "./components/CopyButton";
import { EntryList } from "./components/EntryList";
import { LangSwitch } from "./components/LangSwitch";
import { OriginalText } from "./components/OriginalText";
import { RestoreReply } from "./components/RestoreReply";
import { StepSwitch, type Phase } from "./components/StepSwitch";
import { getInitialLang, saveLang } from "./lib/lang";
import {
  isCrossing,
  maskText,
  normalizeDigits,
  type MaskEntry,
  type MaskType,
} from "./lib/mask";
import { messages, type Lang } from "./lib/messages";

const MASK_TYPES: MaskType[] = ["PERSON", "COMPANY", "PHONE", "EMAIL", "ADDRESS", "OTHER"];

// 追加できなかった理由。表示中に言語を切り替えても追従するよう、文言ではなく種類で持つ
type Rejection = { original: string } & (
  | { reason: "registered"; placeholder: string }
  | { reason: "crossing" }
);

export default function App() {
  const [lang, setLang] = useState<Lang>(getInitialLang);
  const t = messages[lang];
  const [phase, setPhase] = useState<Phase>("input");
  const [text, setText] = useState("");
  const [selectedText, setSelectedText] = useState("");
  const [entries, setEntries] = useState<MaskEntry[]>([]);
  // 復元画面に貼ったAIの回答
  const [reply, setReply] = useState("");
  // 追加できなかった文字列とその理由。別の文字を選んだら表示しない
  const [rejection, setRejection] = useState<Rejection | null>(null);
  const [isConfirmingReset, setIsConfirmingReset] = useState(false);
  const maskedText = maskText(text, entries);

  useEffect(() => {
    document.documentElement.lang = lang;
  }, [lang]);

  function changeLang(nextLang: Lang) {
    setLang(nextLang);
    saveLang(nextLang);
  }

  // 画面を移動する。タブとボタンで結果が変わらないよう、移動に伴う処理はすべてここで行う
  // 選択中の文字は持ち越さない
  function goTo(nextPhase: Phase) {
    // 入力画面を離れるときに全角数字を半角数字に
    if (phase === "input" && nextPhase !== "input") {
      setText(normalizeDigits(text));
    }
    setPhase(nextPhase);
    setSelectedText("");
    // マスクを直すと番号の指す原文が変わりうるので、古い回答を誤って復元しないように消す
    if (nextPhase === "input" || nextPhase === "select") {
      setReply("");
    }
    setRejection(null);
  }

  // ボタン押したとき配列に追加する関数
  function addEntry(type: MaskType) {
    if (!selectedText) {
      return;
    }
    const registered = entries.find((entry) => entry.original === selectedText);
    if (registered) {
      setRejection({
        original: selectedText,
        reason: "registered",
        placeholder: registered.placeholder,
      });
      return;
    }
    if (entries.some((entry) => isCrossing(text, entry.original, selectedText))) {
      setRejection({ original: selectedText, reason: "crossing" });
      return;
    }
    // 件数で数えると、途中を削除した後に番号が重複するので、残っている最大の番号の次にする
    const numbers = entries
      .filter((entry) => entry.type === type)
      .map((entry) => Number(entry.placeholder.match(/\d+/)?.[0]));
    const nextNumber = Math.max(0, ...numbers) + 1;
    const newEntry: MaskEntry = {
      placeholder: `[${type}_${nextNumber}]`,
      original: selectedText,
      type,
    };
    setEntries([...entries, newEntry]);
    setRejection(null);
  }

  // 対応表から1件取り消す
  function removeEntry(placeholder: string) {
    setEntries(entries.filter((entry) => entry.placeholder !== placeholder));
    setRejection(null);
  }

  // 原文も対応表も消して最初の画面に戻る
  function handleReset() {
    setText("");
    setEntries([]);
    setIsConfirmingReset(false);
    goTo("input");
  }

  // プレビュー用に、プレースホルダの部分だけ黒い幕をかけたように表示する
  function renderPreview() {
    const placeholders = new Set(entries.map((entry) => entry.placeholder));
    return maskedText.split(/(\[[A-Z]+_\d+\])/).map((part, index) =>
      placeholders.has(part) ? (
        <mark key={index} className="rounded-sm bg-black px-1 text-white">{part}</mark>
      ) : (
        part
      )
    );
  }

  return (
    <main className="mx-auto flex w-full max-w-md flex-col gap-5 px-4 py-6">
      <header className="relative flex items-center justify-center">
        <h1 className="text-xl tracking-[0.3em]">Veil</h1>
        <div className="absolute right-0">
          <LangSwitch lang={lang} label={t.langSwitchLabel} onChange={changeLang} />
        </div>
      </header>
      <StepSwitch phase={phase} label={t.stepsLabel} stepLabels={t.steps} onMove={goTo} />

      {phase === "input" && (
        <section className="flex flex-col gap-3">
          <p className="text-sm text-gray-600">{t.inputGuide}</p>
          <label htmlFor="original-text" className="text-sm font-bold">{t.original}</label>
          <textarea
            id="original-text"
            className="field-sizing-content max-h-96 min-h-48 w-full rounded-lg border-2 border-gray-300 p-3 outline-none focus:border-black"
            value={text}
            onChange={(event) => setText(event.target.value)}
            placeholder={t.inputPlaceholder}
            rows={10}
          />
          <div className="flex justify-end">
            <Button variant="primary" onClick={() => goTo("select")}>{t.lock}</Button>
          </div>
        </section>
      )}

      {phase === "select" && (
        <section className="flex flex-col gap-3">
          <p className="text-sm text-gray-600">{t.selectGuide}</p>
          <h2 id="locked-text-label" className="text-sm font-bold">{t.original}</h2>
          <OriginalText
            text={text}
            entries={entries}
            labelledBy="locked-text-label"
            onSelect={setSelectedText}
          />
          <p
            className={`truncate rounded-lg border-2 px-3 py-2 ${
              selectedText ? "border-black bg-gray-100" : "border-gray-300 text-gray-600"
            }`}
          >
            {t.selected} {selectedText ? <strong>{selectedText}</strong> : t.nothingSelected}
          </p>
          <div className="flex flex-wrap gap-2">
            {MASK_TYPES.map((type) => (
              <Button
                key={type}
                // フォーカスを移さず、原文の選択ハイライトを残す
                onMouseDown={(event) => event.preventDefault()}
                onClick={() => addEntry(type)}
                disabled={!selectedText}
              >
                {t.types[type]}
              </Button>
            ))}
          </div>
          <p role="status" className="text-sm font-bold">
            {rejection?.original === selectedText && (
              <span className="block border-l-4 border-black bg-gray-100 px-3 py-2">
                {rejection.reason === "registered"
                  ? t.alreadyRegistered(rejection.placeholder)
                  : t.crossing}
              </span>
            )}
          </p>
          <h2 className="text-sm font-bold">{t.entries}</h2>
          <EntryList entries={entries} t={t} onRemove={removeEntry} />
          <h2 className="mt-2 text-sm font-bold">{t.preview}</h2>
          <div
            tabIndex={0}
            role="region"
            aria-label={t.previewLabel}
            className="max-h-28 overflow-y-auto whitespace-pre-wrap break-words rounded-lg border border-gray-300 p-3 text-sm leading-relaxed"
          >
            {renderPreview()}
          </div>
          <div className="flex justify-between gap-2">
            <Button onClick={() => goTo("input")}>{t.backToInput}</Button>
            <Button variant="primary" onClick={() => goTo("result")}>{t.done}</Button>
          </div>
        </section>
      )}

      {phase === "result" && (
        <section className="flex flex-col gap-3">
          <p className="text-sm text-gray-600">
            {text && maskedText === text ? t.nothingMasked : t.resultGuide}
          </p>
          <label htmlFor="masked-text" className="text-sm font-bold">{t.masked}</label>
          <textarea
            id="masked-text"
            className="field-sizing-content max-h-96 min-h-28 w-full rounded-lg border-2 border-black p-3 outline-none"
            value={maskedText}
            readOnly
            rows={10}
          />
          <CopyButton text={maskedText} t={t} />
          <div className="flex justify-between gap-2">
            <Button onClick={() => goTo("select")}>{t.backToSelect}</Button>
            <Button variant="primary" onClick={() => goTo("restore")}>{t.toRestore}</Button>
          </div>
        </section>
      )}

      {phase === "restore" && (
        <section className="flex flex-col gap-3">
          <RestoreReply reply={reply} onReplyChange={setReply} entries={entries} t={t} />
          <div className="flex justify-between gap-2">
            <Button onClick={() => goTo("result")}>{t.backToResult}</Button>
            <Button onClick={() => setIsConfirmingReset(true)}>{t.reset}</Button>
          </div>
        </section>
      )}

      {isConfirmingReset && (
        <ConfirmDialog
          title={t.resetTitle}
          message={t.resetMessage}
          confirmLabel={t.resetConfirm}
          cancelLabel={t.cancel}
          onConfirm={handleReset}
          onCancel={() => setIsConfirmingReset(false)}
        />
      )}
    </main>
  );
}
