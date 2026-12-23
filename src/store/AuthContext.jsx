import { createContext, useState } from "react";

const AuthContext = createContext({
  token: null,
  isLoggedIn: false,
  login: (token) => {},
  updateToken: (token) => {},
});

export const AuthContextProvider = ({ children }) => {
  const [token, setToken] = useState(() => {
    return localStorage.getItem("token") || null;
  });

  const loginHandler = (token) => {
    setToken(token);
    localStorage.setItem("token", token);
  };

  const updateTokenHandler = (token) => {
    setToken(token);
    localStorage.setItem("token", token);
  };

  const contextValue = {
    token,
    isLoggedIn: !!token,
    login: loginHandler,
    updateToken: updateTokenHandler,
  };

  return (
    <AuthContext.Provider value={contextValue}>{children}</AuthContext.Provider>
  );
};

export default AuthContext;