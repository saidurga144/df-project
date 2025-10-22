import React, { useContext } from "react";
import { useNavigate } from "react-router-dom";
import LoginForm from "../components/LoginForm";
import { AuthContext } from "../contexts/AuthContext";

const Auth = () => {
  const { login } = useContext(AuthContext);
  const navigate = useNavigate();

  const handleLogin = async (credentials) => {
    const success = await login(credentials);
    if (success) {
      navigate("/dashboard");
    }
  };

  return (
    <div>
      <h2>Login / Signup</h2>
      <LoginForm onLogin={handleLogin} />
    </div>
  );
};

export default Auth;