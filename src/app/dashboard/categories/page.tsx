import CategoriesPage from "./categories";

// Skip instant-navigation validation for this segment (Next 16 fix for
// `instant-unrendered-segment`): the dashboard guard drops children during
// SSR. The export requires a Server Component module, so the client UI
// lives in ./categories.tsx — page behavior is unchanged.
export const instant = false;

export default function Page() {
  return <CategoriesPage />;
}
