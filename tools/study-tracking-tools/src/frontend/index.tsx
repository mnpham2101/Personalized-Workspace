import React from "react";
import { createRoot } from "react-dom/client";
import { TabbedApp } from "./TabbedApp";

const container = document.getElementById("root");
if (!container) throw new Error("Root element not found");

const root = createRoot(container);

interface FileEntry {
  file: string;
  title: string;
}

fetch("api/list")
  .then((r) => r.json())
  .then((data: { files: FileEntry[] }) => {
    root.render(
      <React.StrictMode>
        <TabbedApp files={data.files} />
      </React.StrictMode>
    );
  })
  .catch(() => {
    root.render(
      <React.StrictMode>
        <TabbedApp files={[]} />
      </React.StrictMode>
    );
  });
