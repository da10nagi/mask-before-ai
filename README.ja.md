# mask-before-ai

Mask personal information before sending it to AI.
Runs entirely in your browser — no server, no uploads.

## Why

AIに相談したい文章には、氏名・電話番号・顧客情報などの個人情報が含まれることが多い。
そのまま送るのは避けたいが、伏せ字にすると文脈が壊れて、AIの回答の質が落ちる。

このツールは、守りたい部分だけを選択してプレースホルダに置き換える。
文脈を保ったまま、安全にAIへ渡せるようにするのが目的。
AIの回答は、貼り戻すと原文に復元できる。

## Privacy

- 原文はサーバーやAI APIに送信されない
- 対応表はブラウザのlocalStorageにだけ保存される
- 静的ファイルのみで動作し、サーバー処理を持たない
- 黒塗りの記録として残るのは種類と件数だけで、原文はログに残らない

## Usage

1. 文章を貼り付ける
2. 守りたい部分を選択して、種類（氏名・電話番号・メール・住所・その他）を選ぶ
3. 黒塗り後の文章をコピーして、任意のAIに貼る
4. AIの回答を貼り戻すと、プレースホルダが原文に復元される

## Development

```bash
npm install
npm run dev
npm run test
```

## Design

設計の詳細は [docs/design.md](docs/design.md) を参照。

