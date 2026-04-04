/**
 * Formats a number as an Indian Rupee currency string with two decimal places.
 */
export const fmtINR = (n: number): string =>
  `₹${Number(n).toLocaleString("en-IN", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;

/**
 * Formats a number as an Indian Rupee string without decimal places (compact display).
 * Returns "₹0" for falsy non-zero values.
 */
export const fmtFull = (n: number | null | undefined): string => {
  if (!n && n !== 0) return "₹0";
  const abs = Math.abs(n);
  const sign = n < 0 ? "-" : "";
  return `${sign}₹${abs.toLocaleString("en-IN")}`;
};
