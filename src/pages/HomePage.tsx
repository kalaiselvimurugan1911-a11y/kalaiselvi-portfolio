import { useEffect, type ReactNode } from "react";
import { useLocation } from "react-router-dom";
import { usePageTitle } from "../hooks/usePageTitle";
import { usePortfolio } from "../context/PortfolioContext";
import { Hero } from "../sections/Hero";
import { Overview } from "../sections/Overview";
import { SkillsGridSection } from "../sections/SkillsGridSection";
import { CodingStatsSection } from "../sections/CodingStatsSection";
import { ProjectsSection } from "../sections/ProjectsSection";
import { PracticeSection } from "../sections/PracticeSection";
import { ExperienceSection } from "../sections/ExperienceSection";
import { EducationSection } from "../sections/EducationSection";
import { CertificatesSection } from "../sections/CertificatesSection";
import { ResumeSection } from "../sections/ResumeSection";
import { ContactSection } from "../sections/ContactSection";
import type { SectionId } from "../types";

export function HomePage() {
  const location = useLocation();
  const { data } = usePortfolio();
  usePageTitle();

  useEffect(() => {
    const id = (location.state as { scrollTo?: string } | null)?.scrollTo;
    if (!id) return;
    if (id === "home") {
      window.scrollTo({ top: 0, behavior: "smooth" });
      return;
    }
    const node = document.getElementById(id);
    node?.scrollIntoView({ behavior: "smooth", block: "start" });
  }, [location.state]);

  const sectionMap: Record<SectionId, ReactNode> = {
    about: (
      <div key="about">
        <Overview />
        <EducationSection />
      </div>
    ),
    skills: (
      <div key="skills">
        <SkillsGridSection />
        <CodingStatsSection />
      </div>
    ),
    projects: (
      <div key="projects">
        <ProjectsSection />
        <PracticeSection />
      </div>
    ),
    experience: <ExperienceSection key="experience" />,
    certificates: <CertificatesSection key="certificates" />,
    resume: <ResumeSection key="resume" />,
    contact: <ContactSection key="contact" />,
  };

  return (
    <>
      <Hero />
      {data.appearance.sections
        .filter((section) => section.visible)
        .map((section) => sectionMap[section.id])}
    </>
  );
}
