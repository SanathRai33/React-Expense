import { createContext, useState, useEffect } from "react";

const FIREBASE_API_KEY = import.meta.env.VITE_FIREBASE_API_KEY;

const AuthContext = createContext({
  token: null,
  isLoggedIn: false,
  isProfileComplete: false,
  profile: { displayName: "", photoUrl: "" },
  login: (token) => { },
  updateToken: (token) => { },
  setProfile: (profile) => { },
});

export const AuthContextProvider = ({ children }) => {
  const [token, setToken] = useState(() => {
    return localStorage.getItem("token") || null;
  });
  const [profile, setProfileState] = useState({
    displayName: "",
    photoUrl: "",
  });

  const loginHandler = (token) => {
    setToken(token);
    localStorage.setItem("token", token);
  };

  const updateTokenHandler = (token) => {
    setToken(token);
    localStorage.setItem("token", token);
  };

  const setProfileHandler = (profile) => {
    setProfileState(profile);
  };

  useEffect(() => {
    if (!token) return;

    const fetchProfile = async () => {
      const url = `https://identitytoolkit.googleapis.com/v1/accounts:lookup?key=${FIREBASE_API_KEY}`;
      try {
        const response = await fetch(url, {
          method: "POST",
          body: JSON.stringify({ idToken: token }),
          headers: { "Content-Type": "application/json" },
        });
        const data = await response.json();
        if (response.ok && data.users && data.users[0]) {
          setProfileState({
            displayName: data.users[0].displayName || "",
            photoUrl: data.users[0].photoUrl || "",
          });
        }
      } catch (error) {
        console.error(error);
      }
    };

    fetchProfile();
  }, [token]);

  const contextValue = {
    token,
    isLoggedIn: !!token,
    isProfileComplete: !!(profile.displayName && profile.photoUrl),
    profile,
    login: loginHandler,
    updateToken: updateTokenHandler,
    setProfile: setProfileHandler,
  };

  return (
    <AuthContext.Provider value={contextValue}>{children}</AuthContext.Provider>
  );
};

export default AuthContext;