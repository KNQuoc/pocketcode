import React from "react";
import ReactDOM from "react-dom/client";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import { App } from "./App";
import { Dashboard } from "./pages/Dashboard";
import { SessionView } from "./pages/SessionView";
import { DiffViewer } from "./pages/DiffViewer";
import { FileBrowser } from "./pages/FileBrowser";
import { Settings } from "./pages/Settings";
import "./index.css";

ReactDOM.createRoot(document.getElementById("root")!).render(
  <React.StrictMode>
    <BrowserRouter>
      <Routes>
        <Route element={<App />}>
          <Route index element={<Dashboard />} />
          <Route path="session/:id" element={<SessionView />} />
          <Route path="diff" element={<DiffViewer />} />
          <Route path="files" element={<FileBrowser />} />
          <Route path="settings" element={<Settings />} />
        </Route>
      </Routes>
    </BrowserRouter>
  </React.StrictMode>
);
