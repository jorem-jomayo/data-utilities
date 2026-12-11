# Data Utilities

A set of small, single-page web tools for everyday data processing: name formatting, email lookup, reference code extraction, and Excel report generation. The landing page (`index.html`) is styled like a macOS window with the refined Liquid Glass look from macOS 27 and iOS 27: a full-height glass sidebar with colored icons, a Home screen that introduces the app, and the selected tool opening in the main area. On phones the sidebar becomes a floating tab bar, like iOS.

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
├── index.html                  # Home page (window, sidebar, Home screen)
├── summary-tool.html           # one HTML file per tool (markup only)
├── email-lookup.html
├── reference-code.html
├── pif-new-endo-mapper.html
├── for-passes.html
├── favicon.svg
├── css/
│   ├── index.css               # Home page: window, Liquid Glass, tab bar
│   ├── tool.css                # shared look for every tool page
│   └── <tool-name>.css         # small extras for one tool
├── js/
│   ├── tools.js                # the list of tools (edit this to add one)
│   ├── app.js                  # Home page: sidebar, routing, appearance
│   ├── boot.js                 # sets theme before the page paints (Home)
│   ├── theme-init.js           # same, for the tool pages
│   ├── icons.js                # shared icon set
│   └── <tool-name>.js          # the logic of one tool
└── README.md
```

The HTML files hold only the markup. Styles live in `css/` and behaviour lives in `js/`. There is no build step and nothing to install; the scripts are plain JavaScript (no modules), so the site also works when you open `index.html` straight from your computer.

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

1. Put the new tool's HTML file in the repo root. For the same look as the others, link `css/tool.css`, add `<script src="js/theme-init.js"></script>` in the `<head>`, and add `<script src="js/icons.js"></script>` right after `<body>`.
2. Open `js/tools.js` and add one line to the `TOOLS` array:

```js
{ icon: "file", color: "green", name: "My New Tool", tag: "short label", href: "my-new-tool.html", desc: "One sentence on what it does.", libs: [] },
```

`icon` is a name from `js/icons.js` (for example `file`, `inbox`, `calendar`, `clipboard`, `top`), and `color` is one of `blue`, `orange`, `green`, `red`, `purple`, or `teal`. `libs` is optional: list any script files the page loads from a CDN, and the Home page will fetch them in the background so the tool opens faster.

The sidebar item, the tab bar on phones, the page title, and the tools list on Home all update from that single line.

## Appearance

Use the button at the top right of the window to choose **Auto**, **Light**, or **Dark**. Auto follows your device setting. The **Liquid Glass** slider goes from Clear to Tinted and controls how transparent the sidebar, tab bar, and popover are, like the new slider in iOS 27 and macOS 27. Both choices are saved in the browser, and the glass turns opaque if your device has Reduce Transparency turned on.

## A note on data

These tools are for internal use. Do not commit real data files (for example any Excel export containing account or loan details) to a public repository. If the repo is public, add them to a `.gitignore` or keep the repo private.

## License

For internal use only. All rights reserved.
