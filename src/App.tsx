import { useState } from "react";
import { Button } from "./components/Button";
import { ConfirmDialog } from "./components/ConfirmDialog";
import { EntryList } from "./components/EntryList";
import { OriginalText } from "./components/OriginalText";
import { StepSwitch, type Phase } from "./components/StepSwitch";
import {
  isCrossing,
  maskText,
  normalizeDigits,
  type MaskEntry,
  type MaskType,
} from "./lib/mask";

const TYPE_LABELS: Record<MaskType, string> = {
  PERSON: "人名",
  PHONE: "電話",
  EMAIL: "メール",
  ADDRESS: "住所",
  OTHER: "その他",
};
const MASK_TYPES = Object.keys(TYPE_LABELS) as MaskType[];

export default function App() {
  const [phase, setPhase] = useState<Phase>("input");
  const [text, setText] = useState("");
  const [selectedText, setSelectedText] = useState("");
  const [entries, setEntries] = useState<MaskEntry[]>([]);
  const [copyStatus, setCopyStatus] = useState<"ok" | "error" | null>(null);
  // 追加できなかった文字列とその理由。別の文字を選んだら表示しない
  const [rejection, setRejection] = useState<{ original: string; reason: string } | null>(null);
  const [isConfirmingReset, setIsConfirmingReset] = useState(false);
  const maskedText = maskText(text, entries);

  // 画面を移動する。選択中の文字とコピー結果の表示は持ち越さない
  function goTo(nextPhase: Phase) {
    setPhase(nextPhase);
    setSelectedText("");
    setCopyStatus(null);
    setRejection(null);
  }

  // ボタン押したとき配列に追加する関数
  function addEntry(type: MaskType) {
    if (!selectedText) {
      return;
    }
    const registered = entries.find((entry) => entry.original === selectedText);
    if (registered) {
      setRejection({ original: selectedText, reason: `${registered.placeholder} として登録済みです` });
      return;
    }
    if (entries.some((entry) => isCrossing(text, entry.original, selectedText))) {
      setRejection({ original: selectedText, reason: "すでにマスク済みの部分と一部だけ重なっています" });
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

  // 固定時に全角数字を半角数字に
  function handleLock() {
    setText(normalizeDigits(text));
    goTo("select");
  }

  // 原文も対応表も消して最初の画面に戻る
  function handleReset() {
    setText("");
    setEntries([]);
    setIsConfirmingReset(false);
    goTo("input");
  }

  // マスク後の文章をクリップボードにコピーする
  async function handleCopy() {
    try {
      await navigator.clipboard.writeText(maskedText);
      setCopyStatus("ok");
    } catch {
      setCopyStatus("error");
    }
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
      <h1 className="text-center text-xl tracking-[0.3em]">Veil</h1>
      <StepSwitch phase={phase} onBack={goTo} />

      {phase === "input" && (
        <section className="flex flex-col gap-3">
          <p className="text-sm text-gray-600">AIに送りたい文章を貼って、固定してください。</p>
          <label htmlFor="original-text" className="text-sm font-bold">原文</label>
          <textarea
            id="original-text"
            className="w-full rounded-lg border-2 border-gray-300 p-3 outline-none focus:border-black"
            value={text}
            onChange={(event) => setText(event.target.value)}
            placeholder="AIに送りたい文章を貼ってください"
            rows={10}
          />
          <div className="flex justify-end">
            <Button variant="primary" onClick={handleLock} disabled={!text.trim()}>文章を固定する</Button>
          </div>
        </section>
      )}

      {phase === "select" && (
        <section className="flex flex-col gap-3">
          <p className="text-sm text-gray-600">隠したい文字を原文から選択して、種類を押してください。</p>
          <h2 id="locked-text-label" className="text-sm font-bold">原文</h2>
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
            選択中: {selectedText ? <strong>{selectedText}</strong> : "なし"}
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
                {TYPE_LABELS[type]}
              </Button>
            ))}
          </div>
          <p role="status" className="text-sm font-bold">
            {rejection?.original === selectedText && (
              <span className="block border-l-4 border-black bg-gray-100 px-3 py-2">
                {rejection.reason}
              </span>
            )}
          </p>
          <h2 className="text-sm font-bold">対応表</h2>
          <EntryList entries={entries} typeLabels={TYPE_LABELS} onRemove={removeEntry} />
          <h2 className="mt-2 text-sm font-bold">マスク後（プレビュー）</h2>
          <div
            tabIndex={0}
            role="region"
            aria-label="マスク後のプレビュー"
            className="max-h-28 overflow-y-auto whitespace-pre-wrap break-words rounded-lg border border-gray-300 p-3 text-sm leading-relaxed"
          >
            {renderPreview()}
          </div>
          <div className="flex justify-between gap-2">
            <Button onClick={() => goTo("input")}>編集に戻る</Button>
            <Button variant="primary" onClick={() => goTo("result")}>完了</Button>
          </div>
        </section>
      )}

      {phase === "result" && (
        <section className="flex flex-col gap-3">
          <p className="text-sm text-gray-600">
            {maskedText === text
              ? "まだ何もマスクされていません。原文のまま表示しています。"
              : "内容を確認し、コピーしてAIに渡してください。"}
          </p>
          <label htmlFor="masked-text" className="text-sm font-bold">マスク後</label>
          <textarea
            id="masked-text"
            className="w-full rounded-lg border-2 border-black p-3 outline-none"
            value={maskedText}
            readOnly
            rows={14}
          />
          <div className="flex items-center gap-3">
            <Button variant="primary" onClick={handleCopy}>コピー</Button>
            <p role="status" className="text-sm">
              {copyStatus === "ok" && "コピーしました"}
              {copyStatus === "error" && "コピーできませんでした。手動で選択してコピーしてください"}
            </p>
          </div>
          <div className="flex justify-between gap-2">
            <Button onClick={() => goTo("select")}>戻って修正</Button>
            <Button onClick={() => setIsConfirmingReset(true)}>最初から</Button>
          </div>
          {isConfirmingReset && (
            <ConfirmDialog
              title="最初からやり直しますか？"
              message="原文と対応表が消えます。この操作は元に戻せません。"
              confirmLabel="消して最初から"
              onConfirm={handleReset}
              onCancel={() => setIsConfirmingReset(false)}
            />
          )}
        </section>
      )}
    </main>
  );
}
