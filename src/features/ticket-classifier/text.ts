// Port of src/ticketclf/text.py (github.com/dineshbolla9/ai-powered-ticket-classification).
// The same cleaning runs on training data and on text typed into the demo, so the model never
// sees raw contact details. Order matters: e-mail before URL, card numbers before phone numbers.

const PII: [string, RegExp][] = [
  ["<EMAIL>", /[\w.+-]+@[\w-]+(?:\.[\w-]+)+/g],
  ["<URL>", /\b(?:https?:\/\/|www\.)\S+/gi],
  ["<IP>", /\b(?:\d{1,3}\.){3}\d{1,3}\b/g],
  ["<CARD>", /\b(?:\d[ -]?){13,19}\b/g],
  ["<IBAN>", /\b[A-Z]{2}\d{2}(?:[ ]?[A-Z0-9]{4}){3,7}\b/g],
  ["<NI_NUMBER>", /\b[A-CEGHJ-PR-TW-Z]{2}\s?\d{2}\s?\d{2}\s?\d{2}\s?[A-D]\b/g],
  ["<PHONE>", /(?<!\w)\+?\(?\d[\d\s().-]{7,}\d\b/g],
];
const PLACEHOLDERS: [string, RegExp][] = [
  ["<PHONE>", /[<[]\s*(?:tel_num|tel number|phone)\s*[>\]]/gi],
  ["<ACCOUNT>", /[<[]\s*acc_num\s*[>\]]/gi],
  ["<EMAIL>", /[<[]\s*email\s*[>\]]/gi],
  ["<NAME>", /[<[]\s*(?:your name|name|customer name)\s*[>\]]/gi],
];

export function scrubPii(text: string): string {
  let out = text;
  for (const [token, re] of PLACEHOLDERS) out = out.replace(re, token);
  for (const [token, re] of PII) out = out.replace(re, token);
  return out;
}

export function cleanText(text: string | null | undefined): string {
  if (text == null) return "";
  return scrubPii(String(text).replace(/<br\s*\/?>/gi, " ")).replace(/\s+/g, " ").trim();
}

export function ticketText(subject: string, body: string): string {
  const s = cleanText(subject), b = cleanText(body);
  return s ? `${s}. ${b}` : b;
}
