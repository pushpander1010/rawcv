import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Contact Us - Support & Queries",
  description:
    "Get in touch with the rawcv support team. We're here to help with resume building, optimization, and technical questions.",
  alternates: { canonical: "https://www.rawcv.com/contact" },
};

export default function ContactLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <>{children}</>;
}