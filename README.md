# mask-before-ai

Mask personal information before sending it to AI.
Runs entirely in your browser — no server, no uploads.

## Why

Text you want to ask AI about often contains personal information: names, phone numbers, customer details.
Sending it as-is is risky, but replacing it with blanks breaks the context and lowers the quality of AI answers.

This tool lets you select only the parts you want to protect and replace them with placeholders.
The goal is to hand text to AI safely, without losing context.
AI answers can be pasted back and restored to the original.

## Privacy

- Original text is never sent to a server or an AI API
- The mapping table is stored only in your browser's localStorage
- The app is static files only; there is no server-side processing
- Records keep only types and counts, never the original text

## Usage

1. Paste your text
2. Select the parts to protect and choose a type (person, phone, email, address, other)
3. Copy the masked text and paste it into any AI
4. Paste the AI answer back to restore the placeholders

## Development

```bash
npm install
npm run dev
npm run test
```

## Design

See [docs/design.md](docs/design.md) for the design details.

