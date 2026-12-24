import type { Metadata } from "next";
import PackagesListPage from "./packages-list";

export const metadata: Metadata = {
  title: "All Packages | CaterPro",
  description: "Browse all published catering packages available on CaterPro.",
};

export default function Page() {
  return <PackagesListPage />;
}
