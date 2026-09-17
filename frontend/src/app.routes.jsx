import React from "react";
import { createBrowserRouter } from "react-router";
import ResearchPage from "./features/research/pages/ResearchPage.jsx";

export const router = createBrowserRouter([
  {
    path: "/",
    element: <ResearchPage />,
  },
]);