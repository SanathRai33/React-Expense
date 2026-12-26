import { createContext, useState, useEffect, useCallback } from "react";

const FIREBASE_API_KEY = import.meta.env.VITE_FIREBASE_API_KEY;
const EXPIRATION_TIME = 5 * 60 * 1000;

const AuthContext = createContext({
  token: null,
  isLoggedIn: false,
  isProfileComplete: false,
  isEmailVerified: false,
  profile: { displayName: "", photoUrl: "" },
  login: (token) => {},
  logout: () => {},
  updateToken: (token) => {},
  setProfile: (profile) => {},
  setEmailVerified: (status) => {},
});

export const AuthContextProvider = ({ children }) => {
  const [token, setToken] = useState(() => {
    const savedToken = localStorage.getItem("token");
    const expirationTime = localStorage.getItem("expirationTime");

    if (!savedToken || !expirationTime || Date.now() >= Number(expirationTime)) {
      localStorage.removeItem("token");
      localStorage.removeItem("expirationTime");
      return null;
    }

    return savedToken;
  });

  const [profile, setProfileState] = useState({
    displayName: "",
    photoUrl: "",
  });
  const [isEmailVerified, setIsEmailVerified] = useState(false);

  const logoutHandler = useCallback(() => {
    setToken(null);
    setProfileState({ displayName: "", photoUrl: "" });
    setIsEmailVerified(false);
    localStorage.removeItem("token");
    localStorage.removeItem("expirationTime");
  }, []);

  const saveTokenWithExpiration = useCallback((newToken) => {
    const expirationTime = Date.now() + EXPIRATION_TIME;
    setToken(newToken);
    localStorage.setItem("token", newToken);
    localStorage.setItem("expirationTime", expirationTime.toString());
  }, []);

  const loginHandler = useCallback(
    (newToken) => {
      saveTokenWithExpiration(newToken);
    },
    [saveTokenWithExpiration]
  );

  const updateTokenHandler = useCallback(
    (newToken) => {
      saveTokenWithExpiration(newToken);
    },
    [saveTokenWithExpiration]
  );

  const setProfileHandler = useCallback((newProfile) => {
    setProfileState(newProfile);
  }, []);

  const setEmailVerifiedHandler = useCallback((status) => {
    setIsEmailVerified(status);
  }, []);

  useEffect(() => {
    if (!token) return;

    const expirationTime = Number(localStorage.getItem("expirationTime"));
    const remainingTime = expirationTime - Date.now();

    if (remainingTime <= 0) {
      logoutHandler();
      return;
    }

    const timer = setTimeout(() => {
      logoutHandler();
    }, remainingTime);

    return () => clearTimeout(timer);
  }, [token, logoutHandler]);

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
          setIsEmailVerified(!!data.users[0].emailVerified);
        } else if (!response.ok && data.error) {
          logoutHandler();
        }
      } catch (error) {
        console.error(error);
      }
    };

    fetchProfile();
  }, [token, logoutHandler]);

  const contextValue = {
    token,
    isLoggedIn: !!token,
    isProfileComplete: !!(profile.displayName && profile.photoUrl),
    isEmailVerified,
    profile,
    login: loginHandler,
    logout: logoutHandler,
    updateToken: updateTokenHandler,
    setProfile: setProfileHandler,
    setEmailVerified: setEmailVerifiedHandler,
  };

  return (
    <AuthContext.Provider value={contextValue}>{children}</AuthContext.Provider>
  );
};

export default AuthContext;