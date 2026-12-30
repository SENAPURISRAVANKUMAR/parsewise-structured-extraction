# Parsewise

Parsewise is a browser-based structured text extraction workspace. Paste or upload text, select a template (or define a small custom schema), review and edit the extracted values, then export JSON or CSV.

## Setup

Requires Node.js 18 or later and npm.

```sh
npm install
npm run dev
```

Open the local URL printed by Vite. To create a production build, run `npm run build`; to serve that build locally, run `npm run preview`.

## Configuration

No environment variables or API credentials are required. Extraction runs entirely in the browser. `.env.example` is included as a reminder that no secret configuration is needed.

## Usage

1. Paste text into the source box or upload a `.txt`, `.md`, `.csv`, or `.json` file.
2. Choose Contact details, Invoice, Meeting notes, or Support ticket. Enable Custom schema to edit field labels, types, and required status.
3. Select **Extract data**. Values are matched with local, rule-based patterns. Unsupported or absent details remain blank.
4. Review the validation feedback and edit any value. Export JSON or CSV, or copy the JSON to the clipboard.

`sample-data/meeting-notes.txt` is safe demo input. **Try an example** loads it directly into the input area.

## Architecture

- `src/ui/` contains the responsive React interface and component styling.
- `src/extraction.ts` contains the extraction rules and schema validation.
- `src/templates.ts` defines the built-in schemas and demo text.
- `src/types.ts` contains shared field and validation types.

The app keeps source text in browser memory; it does not send it to a server. It does not persist input after a page reload.

## Limitations

This is a local pattern-based extractor, not a language model. It recognizes common labels and formats but will miss context-dependent details and may not distinguish multiple unlabeled dates or amounts. A value passing format validation only means it matches the selected type; it does not prove semantic correctness. Conflicting values are flagged where repeated labeled values can be detected. Review the source and all results before relying on them. PDF, Word, and image files are not supported.

## Checks

Run `npm run build` to type-check and create the production bundle.
