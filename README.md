# veil

Mask personal information before sending it to AI.
Runs entirely in your browser — no server, no uploads.

## Why

Text you want to ask AI about often contains personal information: names, phone numbers, customer details.
Sending it as-is is risky, but replacing it with blanks breaks the context and lowers the quality of AI answers.

This tool lets you select only the parts you want to protect and replace them with placeholders.
The goal is to hand text to AI safely, without losing context.

## Privacy

- Original text is never sent to a server or an AI API
- The mapping table lives only in your browser's memory and disappears when you close the page
- The app is static files only; there is no server-side processing

## Usage

1. Paste your text and lock it
2. Select the parts to protect and choose a type (person, company, phone, email, address, other)
3. Copy the masked text and paste it into any AI
4. Paste the AI's reply back to restore the original text (until you close the page)

## Development

```bash
npm install
npm run dev
npm run test