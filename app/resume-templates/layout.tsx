import HowToSchema from "@/components/HowToSchema";

export default function ResumeTemplatesLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      <HowToSchema
        name="How to choose a resume template"
        description="Pick and customize a template in four steps."
        steps={[
          { name: "Browse templates", text: "Compare the available professional resume designs." },
          { name: "Pick your style", text: "Choose a layout that fits your industry and employer." },
          { name: "Customize it", text: "Replace the sample with your own accurate content." },
          { name: "Download", text: "Export your resume as a selectable-text PDF." },
        ]}
      />
      {children}
    </>
  );
}
