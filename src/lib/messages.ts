import type { MaskType } from "./mask";

export type Lang = "ja" | "en";

const ja = {
  langSwitchLabel: "表示言語",
  // ステップ表示
  stepsLabel: "ステップ",
  steps: { input: "入力", select: "マスク", result: "結果" },
  // 入力画面
  inputGuide: "AIに送りたい文章を貼って、固定してください。",
  original: "原文",
  inputPlaceholder: "AIに送りたい文章を貼ってください",
  lock: "文章を固定する",
  // マスク画面
  selectGuide: "隠したい文字を原文から選択して、種類を押してください。",
  selected: "選択中:",
  nothingSelected: "なし",
  types: {
    PERSON: "人名",
    COMPANY: "会社",
    PHONE: "電話",
    EMAIL: "メール",
    ADDRESS: "住所",
    OTHER: "その他",
  } satisfies Record<MaskType, string>,
  alreadyRegistered: (placeholder: string) => `${placeholder} として登録済みです`,
  crossing: "すでにマスク済みの部分と一部だけ重なっています",
  entries: "対応表",
  noEntries: "まだ登録がありません。",
  entryHeading: (placeholder: string, type: string) => `${placeholder}・${type}`,
  remove: "削除",
  removeLabel: (placeholder: string, original: string) => `${placeholder} ${original} を削除`,
  preview: "マスク後（プレビュー）",
  previewLabel: "マスク後のプレビュー",
  backToInput: "編集に戻る",
  done: "完了",
  // 結果画面
  resultGuide: "内容を確認し、コピーしてAIに渡してください。",
  nothingMasked: "まだ何もマスクされていません。原文のまま表示しています。",
  masked: "マスク後",
  copy: "コピー",
  copyOk: "コピーしました",
  copyError: "コピーできませんでした。手動で選択してコピーしてください",
  backToSelect: "戻って修正",
  reset: "最初から",
  // 確認ダイアログ
  resetTitle: "最初からやり直しますか？",
  resetMessage: "原文と対応表が消えます。この操作は元に戻せません。",
  resetConfirm: "消して最初から",
  cancel: "キャンセル",
};

// 日本語の辞書を基準にする。他の言語でキーが足りないと型エラーになる
export type Messages = typeof ja;

const en: Messages = {
  langSwitchLabel: "Language",
  stepsLabel: "Steps",
  steps: { input: "Input", select: "Mask", result: "Result" },
  inputGuide: "Paste the text you want to send to AI, then lock it.",
  original: "Original",
  inputPlaceholder: "Paste your text here",
  lock: "Lock text",
  selectGuide: "Select the text you want to hide, then choose a type.",
  selected: "Selected:",
  nothingSelected: "none",
  types: {
    PERSON: "Person",
    COMPANY: "Company",
    PHONE: "Phone",
    EMAIL: "Email",
    ADDRESS: "Address",
    OTHER: "Other",
  },
  alreadyRegistered: (placeholder) => `Already masked as ${placeholder}`,
  crossing: "This partly overlaps text you've already masked",
  entries: "Masked items",
  noEntries: "Nothing masked yet.",
  entryHeading: (placeholder, type) => `${placeholder} · ${type}`,
  remove: "Remove",
  removeLabel: (placeholder, original) => `Remove ${placeholder} ${original}`,
  preview: "Masked text (preview)",
  previewLabel: "Masked text preview",
  backToInput: "Edit text",
  done: "Done",
  resultGuide: "Check the text, then copy it into your AI chat.",
  nothingMasked: "Nothing is masked yet. This is your original text.",
  masked: "Masked text",
  copy: "Copy",
  copyOk: "Copied",
  copyError: "Couldn't copy. Please select the text and copy it manually.",
  backToSelect: "Back to masking",
  reset: "Start over",
  resetTitle: "Start over?",
  resetMessage: "Your text and all masked items will be cleared. This can't be undone.",
  resetConfirm: "Clear all",
  cancel: "Cancel",
};

export const messages: Record<Lang, Messages> = { ja, en };
