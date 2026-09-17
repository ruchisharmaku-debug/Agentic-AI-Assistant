import React from "react";
import { RouterProvider } from "react-router";
import { router } from "./app.routes.jsx";
import { ResearchProvider } from "./features/research/research.context.jsx";

export default function App() {
  return (
    <ResearchProvider>
      <RouterProvider router={router} />
    </ResearchProvider>
  );
}