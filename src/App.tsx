import { useState } from "react";
import { LandingPage } from "./components/LandingPage";
import { WorkspaceShell } from "./components/workspace/WorkspaceShell";

export default function App() {
  const [view, setView] = useState<"landing" | "workspace">("landing");
  const [workspaceSection, setWorkspaceSection] = useState<string>("dashboard");

  const handleOpenWorkspace = (initialSection = "dashboard") => {
    setWorkspaceSection(initialSection);
    setView("workspace");
    window.scrollTo({ top: 0, behavior: "auto" });
  };

  if (view === "workspace") {
    return (
      <WorkspaceShell
        initialSection={workspaceSection}
        onBackToSite={() => {
          setView("landing");
          window.scrollTo({ top: 0, behavior: "auto" });
        }}
      />
    );
  }

  return <LandingPage onOpenWorkspace={handleOpenWorkspace} />;
}
