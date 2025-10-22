import React from "react";
import { BrowserRouter, Route, Switch } from "react-router-dom";
import Auth from "./pages/Auth";
import Dashboard from "./pages/Dashboard";

/**
 * Main App component that sets up routing for the application.
 * Navigates to the Auth page for login/signup and to the Dashboard after successful login.
 */
export default function App() {
  return (
    <BrowserRouter>
      <Switch>
        <Route path="/" exact component={Auth} />
        <Route path="/dashboard" component={Dashboard} />
      </Switch>
    </BrowserRouter>
  );
}