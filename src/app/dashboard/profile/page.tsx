import ProfilePage from "./profile";

// Skip instant-navigation validation for this segment (same Next 16 fix as
// /dashboard/categories): the dashboard guard drops children during SSR.
// Client UI lives in ./profile.tsx — behavior unchanged.
export const instant = false;

export default function Page() {
  return <ProfilePage />;
}
