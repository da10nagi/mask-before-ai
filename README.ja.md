# veil

Mask personal information before sending it to AI.
Runs entirely in your browser — no server, no uploads.

## Why

AIに相談したい文章には、氏名・電話番号・顧客情報などの個人情報が含まれることが多い。
そのまま送るのは避けたいが、伏せ字にすると文脈が壊れて、AIの回答の質が落ちる。

このツールは、守りたい部分だけを選択してプレースホルダに置き換える。
文脈を保ったまま、安全にAIへ渡せるようにするのが目的。

## Privacy

- 原文はサーバーやAI APIに送信されない
- 対応表はブラウザのメモリ内だけに保持され、ページを閉じると消える
- 静的ファイルのみで動作し、サーバー処理を持たない

## Usage

1. 文章を貼り付けて固定する
2. 守りたい部分を選択して、種類（人名・会社・電話・メール・住所・その他）を選ぶ
3. マスク後の文章をコピーして、任意のAIに貼る
4. AIの回答を貼り戻すと、プレースホルダが原文に復元される（ページを閉じるまで）

## Development

```bash
npm install
npm run dev
npm run test