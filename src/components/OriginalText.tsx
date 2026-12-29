import { useEffect, useLayoutEffect, useRef } from "react";
import { splitByOriginals, type MaskEntry } from "../lib/mask";

type OriginalTextProps = {
  text: string;
  entries: MaskEntry[];
  labelledBy: string;
  onSelect: (selectedText: string) => void;
};

// マスク済みの箇所を灰色で示す
export function OriginalText({ text, entries, labelledBy, onSelect }: OriginalTextProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  // 選択範囲の位置。再描画で消えた選択ハイライトを戻すためだけに使う
  const rangeRef = useRef<{ start: number; end: number } | null>(null);

  useEffect(() => {
    function handleSelectionChange() {
      const container = containerRef.current;
      const selection = window.getSelection();
      rangeRef.current = null;
      if (!container || !selection?.rangeCount || !container.contains(selection.anchorNode)) {
        onSelect("");
        return;
      }
      // 行をまるごと選択すると末尾に改行が付くことがあるので取り除く
      const selected = selection.toString().replace(/\n+$/, "");
      // 空白だけの選択と、原文の外まではみ出した選択は受け付けない
      if (!selected.trim() || !text.includes(selected)) {
        onSelect("");
        return;
      }
      const range = selection.getRangeAt(0);
      const before = document.createRange();
      before.selectNodeContents(container);
      before.setEnd(range.startContainer, range.startOffset);
      const start = before.toString().length;
      rangeRef.current = { start, end: start + selected.length };
      onSelect(selected);
    }

    document.addEventListener("selectionchange", handleSelectionChange);
    return () => document.removeEventListener("selectionchange", handleSelectionChange);
  }, [text, onSelect]);

  // 対応表が変わると原文が描き直されて選択が外れるので、同じ範囲を選択し直す
  useLayoutEffect(() => {
    if (containerRef.current && rangeRef.current) {
      selectRange(containerRef.current, rangeRef.current.start, rangeRef.current.end);
    }
  }, [entries]);

  return (
    <div
      ref={containerRef}
      tabIndex={0}
      role="region"
      aria-labelledby={labelledBy}
      className="max-h-48 min-h-24 overflow-y-auto whitespace-pre-wrap break-words rounded-lg border-2 border-black p-3 leading-relaxed"
    >
      {splitByOriginals(text, entries).map((part, index) =>
        part.masked ? (
          <mark key={index} className="rounded-sm bg-gray-300 text-gray-600">{part.text}</mark>
        ) : (
          part.text
        )
      )}
    </div>
  );
}

// 先頭からの文字数で指定した範囲を選択状態にする
function selectRange(container: HTMLElement, start: number, end: number) {
  const range = document.createRange();
  const walker = document.createTreeWalker(container, NodeFilter.SHOW_TEXT);
  let position = 0;
  let started = false;
  while (walker.nextNode()) {
    const node = walker.currentNode;
    const length = node.textContent?.length ?? 0;
    if (!started && start < position + length) {
      range.setStart(node, start - position);
      started = true;
    }
    if (started && end <= position + length) {
      range.setEnd(node, end - position);
      const selection = window.getSelection();
      selection?.removeAllRanges();
      selection?.addRange(range);
      return;
    }
    position += length;
  }
}
