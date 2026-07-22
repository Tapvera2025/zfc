import type { Metadata } from "next";
import "../services/services.css";
import "./locations.css";

export const metadata: Metadata = {
  title: "Locations We Serve | ZF Canada",
  description:
    "ZF Canada supports immigration clients across Ontario. Find your city to see local details and connect with a licensed immigration consultant near you.",
  alternates: { canonical: "/locations" },
  robots: { index: true, follow: true },
};

export default function LocationsLayout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
