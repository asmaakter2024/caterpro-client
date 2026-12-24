import { Suspense } from "react";
import { Loader } from "@/components/shared/Loader";
import PackageDetailsPage from "./package-details";

// Dynamic package details are fetched client-side (Next 16 cache-components
// opt-out, same pattern as the dashboard pages).
export const instant = false;

export default function Page() {
  return (
    <Suspense fallback={<Loader label="Loading package..." />}>
      <PackageDetailsPage />
    </Suspense>
  );
}
