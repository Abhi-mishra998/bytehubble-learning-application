import React from "react";
import ReactDOM from "react-dom/client";
import { BrowserRouter, Navigate, Route, Routes } from "react-router-dom";
import "./index.css";
import App from "./App";
import Dashboard from "./pages/Dashboard";
import LearningPaths from "./pages/LearningPaths";
import Courses from "./pages/Courses";
import Playground from "./pages/Playground";
import Workflow from "./pages/Workflow";
import Architecture from "./pages/Architecture";
import DeploymentStatus from "./pages/DeploymentStatus";

ReactDOM.createRoot(document.getElementById("root")!).render(
  <React.StrictMode>
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<App />}>
          <Route index element={<Dashboard />} />
          <Route path="learning-paths" element={<LearningPaths />} />
          <Route path="courses" element={<Courses />} />
          <Route path="playground" element={<Playground />} />
          <Route path="workflow" element={<Workflow />} />
          <Route path="architecture" element={<Architecture />} />
          <Route path="deployment" element={<DeploymentStatus />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Route>
      </Routes>
    </BrowserRouter>
  </React.StrictMode>,
);
