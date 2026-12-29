import type { Lang } from "./messages";

const STORAGE_KEY = "veil-lang";

// 前回の選択、ブラウザの言語設定の順に見て、日本語でなければ英語にする
export function getInitialLang(): Lang {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved === "ja" || saved === "en") {
      return saved;
    }
  } catch {
    // localStorageが使えない環境では、ブラウザの言語設定だけで決める
  }
  return /^ja/i.test(navigator.language) ? "ja" : "en";
}

// 保存するのは言語設定だけ。原文と対応表は保存しない
export function saveLang(lang: Lang) {
  try {
    localStorage.setItem(STORAGE_KEY, lang);
  } catch {
    // 保存できなくても、表示の切り替えはそのまま使える
  }
}
