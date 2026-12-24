import MyBookingsPage from "./bookings";

// Skip instant-navigation validation for this segment (same Next 16 fix as
// /dashboard/categories): the dashboard guard drops children during SSR.
// Client UI lives in ./bookings.tsx — behavior unchanged.
export const instant = false;

export default function Page() {
  return <MyBookingsPage />;
}
