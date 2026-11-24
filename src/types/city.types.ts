// Minimal subset of the real City document — just what the Bookings
// filter dropdown needs. GET /cities is the customer-facing app's own
// public endpoint; it has no admin-only equivalent, but city metadata
// isn't sensitive so reusing it here is fine.
export interface City {
  _id: string;
  name: string;
  isActive: boolean;
  isComingSoon: boolean;
}
