/**
 * The price list emailed automatically after someone books a free visit.
 * Prices are never shown on the public page.
 *
 * TODO(client): fill in real prices. While this list is empty, the email
 * says the team will send the rates on WhatsApp instead of showing a table.
 */
export type PriceRow = { service: string; unit: string; price: string; note?: string };

export const priceList: PriceRow[] = [
  // { service: "Boarding, small dog (under 10 kg)", unit: "per night", price: "₹ ..." },
  // { service: "Boarding, medium dog (10–25 kg)", unit: "per night", price: "₹ ..." },
  // { service: "Boarding, large dog (25 kg+)", unit: "per night", price: "₹ ..." },
  // { service: "Cat boarding", unit: "per night", price: "₹ ..." },
  // { service: "Day care, full day", unit: "per day", price: "₹ ..." },
];
