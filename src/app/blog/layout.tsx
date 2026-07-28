import "./blog.css";
import "../services/services.css";

export const metadata = {
  title: "ZF Canada Blog | Immigration News & Tips",
  description: "Read the ZF Canada Blog for the latest immigration news, visa updates, expert tips, and practical guidance for moving to Canada.",
  alternates: { canonical: "/blog" },
  robots: { index: true, follow: true },
};

export default function BlogLayout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
