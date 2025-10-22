import React from "react";
import { BrowserRouter } from "react-router-dom";
import Routes from "./routes/Routes";

/**
 * Main application component that sets up routing.
 */
export default function App() {
  return (
    <BrowserRouter>
      <Routes />
    </BrowserRouter>
  );
}