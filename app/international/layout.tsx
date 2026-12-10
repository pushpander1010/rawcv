import type { Metadata } from "next";
import HowToSchema from "@/components/HowToSchema";

export const metadata: Metadata = {
  title: "International Resume — AI-Powered Format Conversion",
  description:
    "Convert your resume for EU, Canada, US, or general applications with AI-guided section order, regional conventions, and practical formatting tips.",
  alternates: { canonical: "https://www.rawcv.com/international" },
  openGraph: {
    title: "International Resume — AI-Powered Format Conversion",
    description:
      "Convert your resume to EU, Canada, US, or General format with AI. Region-specific rules, tips, and instant conversion.",
    url: "https://www.rawcv.com/international",
  },
};

export default function InternationalLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <>
      <HowToSchema name="How to format an international resume" description="Convert your resume to a regional format in four steps." steps={[{ name: "Choose a country", text: "Pick EU, Canada, or US format." }, { name: "Follow regional rules", text: "Apply country-specific sections and formatting." }, { name: "Build", text: "Build your resume to match the region." }, { name: "Download", text: "Download your resume as a PDF." }]} />
      {children}
    </>
  );
}