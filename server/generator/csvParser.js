const { parse } = require("csv-parse/sync");
const path = require("path");

/**
 * Parse a CSV buffer and extract schema information.
 * Auto-detects types: numbers → uint256, everything else → string.
 *
 * @param {Buffer} fileBuffer - The CSV file contents
 * @param {string} fileName  - Original filename (used to derive contract name)
 * @returns {{ tableName: string, contractName: string, columns: Array<{name: string, solidityType: string}>, rows: Array<Object> }}
 */
function parseCSV(fileBuffer, fileName) {
  const content = fileBuffer.toString("utf-8").trim();

  const records = parse(content, {
    columns: true,
    skip_empty_lines: true,
    trim: true,
  });

  if (records.length === 0) {
    throw new Error("CSV file is empty or has no data rows.");
  }

  const headers = Object.keys(records[0]);

  // Auto-detect types from first few rows
  const columns = headers.map((header) => {
    const isNumeric = records.every((row) => {
      const val = row[header];
      return val !== "" && !isNaN(Number(val)) && val.trim() !== "";
    });

    return {
      name: sanitizeIdentifier(header),
      originalName: header,
      solidityType: isNumeric ? "uint256" : "string",
    };
  });

  // Derive contract name from filename
  const baseName = path.basename(fileName, path.extname(fileName));
  const contractName = toPascalCase(baseName);

  return {
    tableName: baseName,
    contractName,
    columns,
    rows: records,
  };
}

/**
 * Sanitize a string to be a valid Solidity identifier
 */
function sanitizeIdentifier(name) {
  let sanitized = name.replace(/[^a-zA-Z0-9_]/g, "_");
  if (/^[0-9]/.test(sanitized)) {
    sanitized = "_" + sanitized;
  }
  // Convert to camelCase
  return sanitized.charAt(0).toLowerCase() + sanitized.slice(1);
}

/**
 * Convert a string to PascalCase for contract naming
 */
function toPascalCase(str) {
  return str
    .replace(/[^a-zA-Z0-9]/g, " ")
    .split(" ")
    .filter(Boolean)
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1).toLowerCase())
    .join("");
}

module.exports = { parseCSV };
