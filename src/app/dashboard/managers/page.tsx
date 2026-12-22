import ManagersPage from "./managers";

// Skip instant-navigation validation for this segment (same Next 16 fix as
// the other dashboard pages): the dashboard guard drops children during SSR.
export const instant = false;

export default function Page() {
  return <ManagersPage />;
}
