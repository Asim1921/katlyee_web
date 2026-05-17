const fmt = new Intl.NumberFormat("en-US", {
  style: "currency",
  currency: "PKR",
  minimumFractionDigits: 0,
  maximumFractionDigits: 0,
});

export function formatPkr(value: number): string {
  return fmt.format(value).replace("PKR", "PKR ");
}
