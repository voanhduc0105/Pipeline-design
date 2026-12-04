export function isValidBooking(guests) {
  return Number.isInteger(guests) && guests >= 1 && guests <= 10;
}
