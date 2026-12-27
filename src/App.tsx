import { HashRouter, Route, Routes } from "react-router-dom";
import { ThemeProvider } from "./context/ThemeContext";
import { PortfolioProvider } from "./context/PortfolioContext";
import { Navbar } from "./components/Navbar";
import { Footer } from "./components/Footer";
import { ScrollProgress } from "./components/ScrollProgress";
import { HomePage } from "./pages/HomePage";
import { ProjectPage } from "./pages/ProjectPage";
import { HrDashboardPage } from "./pages/HrDashboardPage";
import { MatrixDemoPage } from "./pages/MatrixDemoPage";
import { StudentDemoPage } from "./pages/StudentDemoPage";
import { CarebotDemoPage } from "./pages/CarebotDemoPage";
import { WasteDemoPage } from "./pages/WasteDemoPage";
import { PracticePage } from "./pages/PracticePage";
import { AdminLoginPage } from "./pages/AdminLoginPage";
import { AdminDashboardPage } from "./pages/AdminDashboardPage";
import { NotFoundPage } from "./pages/NotFoundPage";

export default function App() {
  return (
    <ThemeProvider>
      <PortfolioProvider>
        <HashRouter>
          <ScrollProgress />
          <button
            className="btn btn-primary sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-4 focus:z-[70]"
            type="button"
            onClick={() => document.getElementById("main")?.focus()}
          >
            Skip to content
          </button>
          <Navbar />
          <main id="main" tabIndex={-1}>
            <Routes>
              <Route path="/" element={<HomePage />} />
              <Route path="/projects/hr-analytics-dashboard" element={<HrDashboardPage />} />
              <Route path="/projects/:slug" element={<ProjectPage />} />
              <Route path="/demo/matrix" element={<MatrixDemoPage />} />
              <Route path="/demo/student-records" element={<StudentDemoPage />} />
              <Route path="/demo/carebot-rules" element={<CarebotDemoPage />} />
              <Route path="/demo/waste-simulation" element={<WasteDemoPage />} />
              <Route path="/practice/:slug" element={<PracticePage />} />
              <Route path="/admin/login" element={<AdminLoginPage />} />
              <Route path="/admin" element={<AdminDashboardPage />} />
              <Route path="*" element={<NotFoundPage />} />
            </Routes>
          </main>
          <Footer />
        </HashRouter>
      </PortfolioProvider>
    </ThemeProvider>
  );
}
