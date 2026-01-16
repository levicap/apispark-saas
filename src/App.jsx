import React from "react";
import Routes from "./Routes";
import { ProjectProvider } from "./contexts/ProjectContext";
import { ToastProvider } from "./contexts/ToastContext";
import { AuthProvider } from "./contexts/AuthContext";

function App() {
  return (
    <ToastProvider>
      <AuthProvider>
        <ProjectProvider>
          <Routes />
        </ProjectProvider>
      </AuthProvider>
    </ToastProvider>
  );
}

export default App;
