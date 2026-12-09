// Fixed display conversion rate. Product and order records remain in PKR.
export const PKR_PER_USD = 280;
export function pkrToUsd(amountPkr: number) { return amountPkr / PKR_PER_USD; }
export function formatUsd(amountPkr: number) { return new Intl.NumberFormat("en-US", { style: "currency", currency: "USD", maximumFractionDigits: 2 }).format(pkrToUsd(amountPkr)); }
