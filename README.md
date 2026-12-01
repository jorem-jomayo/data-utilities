# Data Utilities

A set of small, single-page web tools for everyday data processing: name formatting, email lookup, reference code extraction, and Excel report generation. The landing page (`index.html`) is styled like X (Twitter): the page opens on a Home profile that introduces the app (a pinned welcome post, how it works, and what's inside), the tools are listed in a left sidebar, and the selected tool opens in the middle of the page.

**Live page:** https://joremacerado1999-lgtm.github.io/data-utilities/

## Tools

| Tool | File | What it does |
| --- | --- | --- |
| For Summary Template | `summary-tool.html` | Fixes your file from INDEXONE so it becomes your SUMMARY TEMPLATE. |
| Email Lookup | `email-lookup.html` | Paste the FINAL and copy the EMAIL ADDRESS. |
| Get Reference Code | `reference-code.html` | Extracts the file from DLX and gets your correct REFERENCE CODE. |
| PIF NEW ENDO Mapper | `pif-new-endo-mapper.html` | Generates SUMMARY PIF HOMELOAN NEW ENDO from your PIF Excel file. |
| For Passes | `for-passes.html` | Extracts data from the RESULT sheet, filters BANK = "PIF HOME LOAN", splits CANCEL rows, and creates a UNIQ sheet. |

## Project structure

```
data-utilities/
├── index.html                  # landing page with sidebar and tool list
├── summary-tool.html
├── email-lookup.html
├── reference-code.html
├── pif-new-endo-mapper.html
├── for-passes.html
└── README.md
```

Each tool is a standalone HTML file. There is no build step and no dependencies to install for the landing page.

## Run locally

Open `index.html` in a browser, or serve the folder:

```bash
python -m http.server 8000
```

Then go to http://localhost:8000.

## Deploy with GitHub Pages

1. Push the files to the repository root on the `main` branch.
2. Go to **Settings → Pages**.
3. Under **Build and deployment**, set the source to **Deploy from a branch**, choose `main` and `/ (root)`, then save.
4. After a minute or two the site is live at the URL above.

## Add a new tool

1. Put the new tool's HTML file in the repo root.
2. Open `index.html` and add one line to the `TOOLS` array in the script:

```js
{ icon: "file", name: "My New Tool", tag: "short label", href: "my-new-tool.html", desc: "One sentence on what it does." },
```

The `icon` is the name of an icon in the page's SVG sprite (for example `file`, `inbox`, `calendar`, `clipboard`, `top`).

The sidebar link, the page title, and the "What's inside" list on Home update from that single entry.

## Themes

The pages use the same two themes X offers today: **Light** and **Dark** (Lights out). The theme follows your device setting until you pick one, and the choice is saved in the browser.

## A note on data

These tools are for internal use. Do not commit real data files (for example any Excel export containing account or loan details) to a public repository. If the repo is public, add them to a `.gitignore` or keep the repo private.

## License

For internal use only. All rights reserved.
