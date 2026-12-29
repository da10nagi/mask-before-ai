export type MaskType = "PERSON" | "COMPANY" | "PHONE" | "EMAIL" | "ADDRESS" | "OTHER";

export type MaskEntry = {
    placeholder: string;
    original: string;
    type: MaskType;
};

// 置き換えの関数
// 1件ずつ置換すると、先に入れたプレースホルダの中身まで置換されうるので、原文を分けてから一度に置き換える
export function maskText(text: string, entries: MaskEntry[]): string {
    const placeholders = new Map(entries.map((entry) => [entry.original, entry.placeholder]));
    return splitByOriginals(text, entries)
        .map((part) => (part.masked ? placeholders.get(part.text) ?? part.text : part.text))
        .join("");
}

// 置き換え時に長い順に並び替えて山田、山田太郎を混在しないようにする仕組み
export function sortEntries(entries: MaskEntry[]): MaskEntry[] {
    const sortedEntries = [...entries].sort(
        (a, b) => b.original.length - a.original.length
    );
    return sortedEntries;
}

// 文章固定時に全角数字を半角数字に置き換える
export const normalizeDigits = (s: string) =>
  s.replace(/[０-９]/g, (c) => String.fromCharCode(c.charCodeAt(0) - 0xfee0));

// 原文を、対応表に登録済みの部分とそれ以外に分ける
export function splitByOriginals(
  text: string,
  entries: MaskEntry[]
): { text: string; masked: boolean }[] {
  if (entries.length === 0) {
    return [{ text, masked: false }];
  }
  const pattern = sortEntries(entries)
    .map((entry) => entry.original.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"))
    .join("|");
  // かっこ付きの正規表現で分けると、奇数番目が一致した部分になる
  return text
    .split(new RegExp(`(${pattern})`))
    .map((part, index) => ({ text: part, masked: index % 2 === 1 }))
    .filter((part) => part.text !== "");
}

// AIの回答を、復元した部分・対応表にないプレースホルダらしき部分・それ以外に分ける
// 1件ずつ置換すると、復元した原文の中身まで置換されうるので、回答を分けてから一度に戻す
export function splitByPlaceholders(
  text: string,
  entries: MaskEntry[]
): { text: string; kind: "text" | "restored" | "unknown" }[] {
  const originals = new Map(entries.map((entry) => [entry.placeholder, entry.original]));
  return text
    .split(/(\[[A-Z]+_\d+\])/)
    .map((part, index) => {
      if (index % 2 === 0) {
        return { text: part, kind: "text" as const };
      }
      const original = originals.get(part);
      return original === undefined
        ? { text: part, kind: "unknown" as const }
        : { text: original, kind: "restored" as const };
    })
    .filter((part) => part.text !== "");
}

// 復元の関数。対応表にないプレースホルダはそのまま残す
export function restoreText(text: string, entries: MaskEntry[]): string {
  return splitByPlaceholders(text, entries)
    .map((part) => part.text)
    .join("");
}

// 原文の中で2つの文字列が交差する（一部だけ重なる）箇所があるか
// 片方がもう片方に収まる重なりは、長い順の置換で壊れないので交差とみなさない
export function isCrossing(text: string, a: string, b: string): boolean {
  const startsOfB = findStarts(text, b);
  return findStarts(text, a).some((startA) =>
    startsOfB.some((startB) => {
      const endA = startA + a.length;
      const endB = startB + b.length;
      return (
        (startA < startB && startB < endA && endA < endB) ||
        (startB < startA && startA < endB && endB < endA)
      );
    })
  );
}

function findStarts(text: string, target: string): number[] {
  const starts: number[] = [];
  let index = text.indexOf(target);
  while (index !== -1) {
    starts.push(index);
    index = text.indexOf(target, index + 1);
  }
  return starts;
}
