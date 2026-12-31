import { useState } from "react";
import { ErrorBoundary } from "./components/ErrorBoundary";
import { LandingPage } from "./components/LandingPage";
import { WorkspaceShell } from "./components/workspace/WorkspaceShell";
import { AuthProvider } from "./contexts/AuthContext";

export default function App() {
  const [view, setView] = useState<"landing" | "workspace">("landing");
  const [workspaceSection, setWorkspaceSection] = useState<string>("dashboard");

  const handleOpenWorkspace = (initialSection = "dashboard") => {
    setWorkspaceSection(initialSection);
    setView("workspace");
    window.scrollTo({ top: 0, behavior: "auto" });
  };

  return (
    <ErrorBoundary>
      <AuthProvider>
        {view === "workspace" ? (
          <WorkspaceShell
            initialSection={workspaceSection}
            onBackToSite={() => {
              setView("landing");
              window.scrollTo({ top: 0, behavior: "auto" });
            }}
          />
        ) : (
          <LandingPage onOpenWorkspace={handleOpenWorkspace} />
        )}
      </AuthProvider>
    </ErrorBoundary>
  );
}
