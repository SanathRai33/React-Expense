// src/components/Auth/AuthForm.jsx
import { useState, useRef } from "react";
import { useNavigate } from "react-router-dom";
import { useDispatch } from "react-redux";
import classes from "./AuthForm.module.css";
import { authActions } from "../../store/auth";

const FIREBASE_API_KEY = import.meta.env.VITE_FIREBASE_API_KEY;
const EXPIRATION_TIME = 5 * 60 * 1000;

const AuthForm = () => {
  const [isLogin, setIsLogin] = useState(true);
  const [isLoading, setIsLoading] = useState(false);

  const emailInputRef = useRef();
  const passwordInputRef = useRef();
  const confirmPasswordInputRef = useRef();

  const dispatch = useDispatch();
  const navigate = useNavigate();

  const switchAuthModeHandler = () => {
    setIsLogin((prevState) => !prevState);
  };

  const forgotPasswordHandler = () => {
    navigate("/forgot-password");
  };

  const submitHandler = async (event) => {
    event.preventDefault();

    const enteredEmail = emailInputRef.current.value;
    const enteredPassword = passwordInputRef.current.value;

    if (!isLogin) {
      const enteredConfirmPassword = confirmPasswordInputRef.current.value;
      if (enteredPassword !== enteredConfirmPassword) {
        alert("Passwords do not match!");
        return;
      }
    }

    setIsLoading(true);

    const url = isLogin
      ? `https://identitytoolkit.googleapis.com/v1/accounts:signInWithPassword?key=${FIREBASE_API_KEY}`
      : `https://identitytoolkit.googleapis.com/v1/accounts:signUp?key=${FIREBASE_API_KEY}`;

    try {
      const response = await fetch(url, {
        method: "POST",
        body: JSON.stringify({
          email: enteredEmail,
          password: enteredPassword,
          returnSecureToken: true,
        }),
        headers: {
          "Content-Type": "application/json",
        },
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error.message || "Authentication failed!");
      }

      if (isLogin) {
        const expirationTime = Date.now() + EXPIRATION_TIME;
        dispatch(
          authActions.login({
            token: data.idToken,
            userId: data.localId,
            expirationTime,
          })
        );
        alert("Login successful!");
      } else {
        alert("Account created successfully!");
      }
    } catch (error) {
      alert(error.message || "Authentication failed!");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <section className={classes.auth}>
      <h1>{isLogin ? "Login" : "SignUp"}</h1>

      <form onSubmit={submitHandler}>
        <div className={classes.control}>
          <label htmlFor="email">Email</label>
          <input type="email" id="email" required ref={emailInputRef} />
        </div>

        <div className={classes.control}>
          <label htmlFor="password">Password</label>
          <input
            type="password"
            id="password"
            required
            minLength={6}
            ref={passwordInputRef}
          />
        </div>

        {!isLogin && (
          <div className={classes.control}>
            <label htmlFor="confirmPassword">Confirm Password</label>
            <input
              type="password"
              id="confirmPassword"
              required
              minLength={6}
              ref={confirmPasswordInputRef}
            />
          </div>
        )}

        <div className={classes.actions}>
          {!isLoading && (
            <button type="submit">{isLogin ? "Login" : "Sign up"}</button>
          )}
          {isLoading && <p>Sending request...</p>}

          {isLogin && (
            <button
              type="button"
              className={classes.toggle}
              onClick={forgotPasswordHandler}
              disabled={isLoading}
            >
              Forgot password?
            </button>
          )}

          <button
            type="button"
            className={classes.toggle}
            onClick={switchAuthModeHandler}
            disabled={isLoading}
          >
            {isLogin
              ? "Don't have an account? Sign up"
              : "Already have an account? Log in"}
          </button>
        </div>
      </form>
    </section>
  );
};

export default AuthForm;