import { useState } from "react";
import type { Messages } from "../lib/messages";
import { Button } from "./Button";

type CopyButtonProps = {
  text: string;
  t: Messages;
};

// 文章をクリップボードにコピーし、結果を横に表示する
export function CopyButton({ text, t }: CopyButtonProps) {
  // コピーした文章も持ち、文章が変わったら前の結果を表示しない
  const [result, setResult] = useState<{ text: string; ok: boolean } | null>(null);

  async function handleCopy() {
    try {
      await navigator.clipboard.writeText(text);
    } catch {
      setResult({ text, ok: false });
      return;
    }
    setResult({ text, ok: true });
  }

  return (
    <div className="flex items-center gap-3">
      <div className="shrink-0">
        <Button variant="primary" onClick={handleCopy}>{t.copy}</Button>
      </div>
      <p role="status" className="text-sm">
        {result?.text === text && (result.ok ? t.copyOk : t.copyError)}
      </p>
    </div>
  );
}
