import { useContext } from "react";
import { AuthContext } from "../contexts/AuthContext";

const useAuth = () => {
  const { login, logout, isAuthenticated } = useContext(AuthContext);

  const handleLogin = async (username: string, password: string) => {
    const success = await login(username, password);
    return success;
  };

  return {
    handleLogin,
    logout,
    isAuthenticated,
  };
};

export default useAuth;