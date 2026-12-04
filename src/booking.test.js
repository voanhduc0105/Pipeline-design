import { isValidBooking } from "./booking.js";

test("accepts 4 guests", () => {
  expect(isValidBooking(4)).toBe(true);
});

test("rejects 0 guests", () => {
  expect(isValidBooking(0)).toBe(false);
});
