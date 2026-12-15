
function safeCsvValue(value) {
  if (value === null || value === undefined) {
    return "";
  }

  let text =
    typeof value === "object"
      ? JSON.stringify(value)
      : String(value);

  // Prevent spreadsheet formula injection.
  if (/^[\s]*[=+\-@]/.test(text)) {
    text = `'${text}`;
  }

  return `"${text.replace(/"/g, '""')}"`;
}

export function toCsv(rows, columns) {
  const header = columns
    .map((column) => safeCsvValue(column.label))
    .join(",");

  const data = rows.map((row) =>
    columns
      .map((column) => safeCsvValue(column.value(row)))
      .join(",")
  );

  return [header, ...data].join("\r\n");
}
