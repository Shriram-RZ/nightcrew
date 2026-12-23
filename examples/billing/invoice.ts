import { settlementCurrency } from "./currency"
import { adjustment } from "./fees"

export function invoiceLabel(cents: number) {
  return settlementCurrency + " " + (cents / 100).toFixed(2) + " / " + adjustment
}
