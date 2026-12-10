// The list of tools. To add a tool, add one line here (and put its HTML file in the repo root).
// color: blue, orange, green, red, purple, teal    icon: a name from js/icons.js
const TOOLS = [
  { icon: "clipboard", color: "blue",   name: "For Summary Template", tag: "for process",     href: "summary-tool.html",        desc: "Fixes your file from INDEXONE so it becomes your SUMMARY TEMPLATE." },
  { icon: "inbox",     color: "orange", name: "Email Lookup",         tag: "get email",       href: "email-lookup.html",        desc: "Paste the FINAL and copy the EMAIL ADDRESS." },
  { icon: "file",      color: "green",  name: "Get Reference Code",   tag: "from DLX",        href: "reference-code.html",      desc: "Extracts the file from DLX and gets your correct REFERENCE CODE." },
  { icon: "calendar",  color: "red",    name: "PIF NEW ENDO Mapper",  tag: "excel processor", href: "pif-new-endo-mapper.html", desc: "Generates SUMMARY PIF HOMELOAN NEW ENDO from your PIF Excel file." },
  { icon: "top",       color: "purple", name: "For Passes",           tag: "excel processor", href: "for-passes.html",          desc: "Extracts data from the RESULT sheet, filters BANK = \"PIF HOME LOAN\", splits CANCEL rows, and creates a UNIQ sheet." }
];
