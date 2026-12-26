type SaveFile = (filename: string, content: string, type: string) => void | Promise<void>;

let saveFile: SaveFile = (filename, content, type) => {
  const url = URL.createObjectURL(new Blob([content], { type }));
  const link = Object.assign(document.createElement('a'), { href: url, download: filename });
  link.click();
  URL.revokeObjectURL(url);
};

/** Lets an embedded build, such as a desktop shell, supply its own save dialog. */
export function setFileSaver(saver: SaveFile): void {
  saveFile = saver;
}

export const downloadFile: SaveFile = (...args) => saveFile(...args);

/** Quotes a CSV cell and defuses values a spreadsheet would run as a formula. */
function csvCell(value: string | number | undefined): string {
  const text = String(value ?? '');
  const safe = typeof value === 'string' && /^[=+\-@\t\r]/.test(text) ? `'${text}` : text;
  return /[",\n]/.test(safe) ? `"${safe.replaceAll('"', '""')}"` : safe;
}

export const toCsv = (rows: (string | number | undefined)[][]) =>
  rows.map((row) => row.map(csvCell).join(',')).join('\n');
