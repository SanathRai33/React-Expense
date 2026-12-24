import { useState, useContext } from "react";
import { useNavigate } from "react-router-dom";
import AuthContext from "../store/AuthContext";
import classes from "./HomePage.module.css";

const FIREBASE_API_KEY = import.meta.env.VITE_FIREBASE_API_KEY;

const HomePage = () => {
  const [isSending, setIsSending] = useState(false);
  const [emailSent, setEmailSent] = useState(false);

  const authCtx = useContext(AuthContext);
  const navigate = useNavigate();

  const verifyEmailHandler = async () => {
    setIsSending(true);

    const url = `https://identitytoolkit.googleapis.com/v1/accounts:sendOobCode?key=${FIREBASE_API_KEY}`;

    try {
      const response = await fetch(url, {
        method: "POST",
        body: JSON.stringify({
          requestType: "VERIFY_EMAIL",
          idToken: authCtx.token,
        }),
        headers: {
          "Content-Type": "application/json",
        },
      });

      const data = await response.json();

      if (!response.ok) {
        const errorMessage = data.error.message;
        if (errorMessage === "EMAIL_NOT_FOUND") {
          throw new Error("Email not found!");
        } else if (errorMessage === "INVALID_ID_TOKEN") {
          throw new Error("Invalid token. Please login again.");
        } else if (errorMessage === "USER_NOT_FOUND") {
          throw new Error("User not found!");
        } else if (errorMessage === "TOO_MANY_ATTEMPTS_TRY_LATER") {
          throw new Error("Too many attempts. Try again later.");
        } else {
          throw new Error(errorMessage || "Failed to send verification email!");
        }
      }

      alert("Verification email sent! Check your inbox and click the link to verify.");
      setEmailSent(true);
    } catch (error) {
      alert(error.message || "Failed to send verification email!");
    } finally {
      setIsSending(false);
    }
  };

  const logoutHandler = () => {
    authCtx.logout();
    navigate("/login");
  };

  return (
    <div className={classes.homePage}>
      <div className={classes.topBar}>
        <span className={classes.welcomeText}>
          {authCtx.isProfileComplete
            ? "Welcome to Expense Tracker"
            : "Welcome to Expense Tracker!!!"}
        </span>

        <div className={classes.topBarRight}>
          {!authCtx.isEmailVerified && (
            <button
              className={classes.verifyBtn}
              onClick={verifyEmailHandler}
              disabled={isSending}
            >
              {isSending ? "Sending..." : "Verify Email"}
            </button>
          )}

          {authCtx.isEmailVerified && (
            <span className={classes.verifiedText}>Email Verified</span>
          )}

          {emailSent && !authCtx.isEmailVerified && (
            <span className={classes.sentText}>Check your email to verify</span>
          )}

          <button className={classes.logoutBtn} onClick={logoutHandler}>
            Logout
          </button>

          {!authCtx.isProfileComplete && (
            <div className={classes.incompleteBanner}>
              Your profile is Incomplete.
              <button
                className={classes.completeLink}
                onClick={() => navigate("/profile")}
              >
                Complete now
              </button>
            </div>
          )}
        </div>
      </div>

      {authCtx.isProfileComplete && (
        <div className={classes.welcomeContainer}>
          <h1>Welcome to Expense Tracker</h1>
        </div>
      )}
    </div>
  );
};

export default HomePage;