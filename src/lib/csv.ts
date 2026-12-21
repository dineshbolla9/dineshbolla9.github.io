// Minimal RFC 4180 CSV parser: quoted fields, escaped quotes (""), embedded commas and
// newlines, CRLF or LF line endings. Every value is returned as text, like `dtype=str`
// in the Python engines, so type problems surface as validation issues rather than crashes.

export function parseCsv(text: string, delimiter = ","): string[][] {
  const rows: string[][] = [];
  let row: string[] = [];
  let field = "";
  let quoted = false;
  let i = 0;
  const src = text.charCodeAt(0) === 0xfeff ? text.slice(1) : text; // strip BOM

  while (i < src.length) {
    const ch = src[i];
    if (quoted) {
      if (ch === '"') {
        if (src[i + 1] === '"') { field += '"'; i += 2; continue; }
        quoted = false; i++; continue;
      }
      field += ch; i++; continue;
    }
    if (ch === '"' && field === "") { quoted = true; i++; continue; }
    if (ch === delimiter) { row.push(field); field = ""; i++; continue; }
    if (ch === "\r" || ch === "\n") {
      row.push(field); field = "";
      rows.push(row); row = [];
      i += ch === "\r" && src[i + 1] === "\n" ? 2 : 1;
      continue;
    }
    field += ch; i++;
  }
  if (field !== "" || row.length) { row.push(field); rows.push(row); }
  return rows.filter((r) => !(r.length === 1 && r[0] === ""));
}

/** Parse CSV text into a header and objects keyed by column name. */
export function parseCsvObjects(text: string): { header: string[]; records: Record<string, string>[]; ragged: number[] } {
  const [header = [], ...rows] = parseCsv(text);
  const ragged: number[] = [];
  const records = rows.map((r, i) => {
    if (r.length !== header.length) ragged.push(i + 2);
    return Object.fromEntries(header.map((h, j) => [h, r[j] ?? ""]));
  });
  return { header, records, ragged };
}
