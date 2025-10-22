import React from "react";
import { Route, Switch } from "react-router-dom";
import Auth from "../pages/Auth";
import Dashboard from "../pages/Dashboard";
import PrivateRoute from "../components/PrivateRoute";

const Routes = () => {
  return (
    <Switch>
      <Route path="/" exact component={Auth} />
      <PrivateRoute path="/dashboard" component={Dashboard} />
    </Switch>
  );
};

export default Routes;