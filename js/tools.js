// The list of tools. To add a tool, add one line here (and put its HTML file in the repo root).
// color: blue, orange, green, red, purple, teal    icon: a name from js/icons.js
// libs: the script files that page loads from a CDN (fetched in the background so the tool opens faster)
const TOOLS = [
  { icon: "clipboard", color: "blue",   name: "For Summary Template", tag: "for process",     href: "summary-tool.html",        desc: "Fixes your file from INDEXONE so it becomes your SUMMARY TEMPLATE.", libs: ["https://cdnjs.cloudflare.com/ajax/libs/xlsx/0.18.5/xlsx.full.min.js"] },
  { icon: "inbox",     color: "orange", name: "Email Lookup",         tag: "get email",       href: "email-lookup.html",        desc: "Paste the FINAL and copy the EMAIL ADDRESS.", libs: [] },
  { icon: "file",      color: "green",  name: "Get Reference Code",   tag: "from DLX",        href: "reference-code.html",      desc: "Extracts the file from DLX and gets your correct REFERENCE CODE.", libs: ["https://cdn.jsdelivr.net/npm/xlsx@0.18.5/dist/xlsx.full.min.js"] },
  { icon: "calendar",  color: "red",    name: "PIF NEW ENDO Mapper",  tag: "excel processor", href: "pif-new-endo-mapper.html", desc: "Generates SUMMARY PIF HOMELOAN NEW ENDO from your PIF Excel file.", libs: ["https://cdnjs.cloudflare.com/ajax/libs/xlsx/0.18.5/xlsx.full.min.js", "https://cdnjs.cloudflare.com/ajax/libs/exceljs/4.4.0/exceljs.min.js"] },
  { icon: "top",       color: "purple", name: "For Passes",           tag: "excel processor", href: "for-passes.html",          desc: "Extracts data from the RESULT sheet, filters BANK = \"PIF HOME LOAN\", splits CANCEL rows, and creates a UNIQ sheet.", libs: ["https://cdnjs.cloudflare.com/ajax/libs/xlsx/0.18.5/xlsx.full.min.js", "https://cdnjs.cloudflare.com/ajax/libs/exceljs/4.4.0/exceljs.min.js", "https://cdnjs.cloudflare.com/ajax/libs/FileSaver.js/2.0.5/FileSaver.min.js"] }
];
