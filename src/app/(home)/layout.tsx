import type { Metadata } from "next";
import "../services/services.css";
import "./home.css";

export const metadata: Metadata = {
  title: "Best Licensed Immigration Consultant Canada | ZFCanada",
  description:
    "Looking for an Express Entry Consultant Canada? ZF Canada offers licensed immigration consultants for work permits, study permits, and Canada visas.",
  keywords: "immigration consultant Canada, RCIC, ZF Canada, Canadian immigration, visa consultant Mississauga",
  alternates: { canonical: "/" },
  robots: { index: true, follow: true },
};

export default function HomeLayout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
