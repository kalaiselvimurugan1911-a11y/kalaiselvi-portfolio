import { Download, ExternalLink, FileText } from "lucide-react";
import { usePortfolio } from "../context/PortfolioContext";
import { SectionHeading } from "../components/SectionHeading";

export function ResumeSection() {
  const { data } = usePortfolio();
  const { resume } = data;
  const section = data.appearance.sections.find((s) => s.id === "resume");
  const resumeUrl = resume.fileDataUrl || resume.fallbackHref;
  const fileName = resume.fileName || "Kalaiselvi_Resume.pdf";

  return (
    <section id="resume" className="mx-auto max-w-6xl scroll-mt-24 px-4 py-16">
      <SectionHeading
        kicker={section?.kicker ?? "Resume"}
        title={section?.heading ?? "Download my latest resume."}
        text={
          section?.intro ??
          "Always serves the latest resume PDF uploaded in the Admin Dashboard."
        }
      />

      <div className="panel mt-8 flex flex-col items-start justify-between gap-6 p-6 md:flex-row md:items-center">
        <div className="flex items-start gap-4">
          <div
            className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl"
            style={{
              background: "color-mix(in srgb, var(--accent) 16%, transparent)",
              color: "var(--accent)",
            }}
          >
            <FileText size={24} />
          </div>
          <div>
            <h3 className="text-lg font-semibold">{fileName}</h3>
            <p className="muted mt-1 text-sm">
              {resume.updatedAt
                ? `Updated via Admin Dashboard on ${new Date(resume.updatedAt).toLocaleDateString()}`
                : "Bundled PDF resume (public/assets/resume.pdf)"}
            </p>
          </div>
        </div>

        <div className="flex flex-wrap gap-3">
          <a className="btn btn-primary" href={resumeUrl} download={fileName}>
            <Download size={16} />
            Download Resume
          </a>
          <a className="btn btn-secondary" href={resumeUrl} target="_blank" rel="noreferrer">
            <ExternalLink size={16} />
            Open in New Tab
          </a>
        </div>
      </div>
    </section>
  );
}
