import { useState, useRef } from "react";
import { useNavigate } from "react-router-dom";
import classes from "../components/Auth/AuthForm.module.css";

const FIREBASE_API_KEY = import.meta.env.VITE_FIREBASE_API_KEY;

const ForgotPassword = () => {
    const [isLoading, setIsLoading] = useState(false);
    const emailInputRef = useRef();
    const navigate = useNavigate();

    const submitHandler = async (event) => {
        event.preventDefault();

        const enteredEmail = emailInputRef.current.value;
        setIsLoading(true);

        const url = `https://identitytoolkit.googleapis.com/v1/accounts:sendOobCode?key=${FIREBASE_API_KEY}`;

        try {
            const response = await fetch(url, {
                method: "POST",
                body: JSON.stringify({
                    requestType: "PASSWORD_RESET",
                    email: enteredEmail,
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
                } else if (errorMessage === "INVALID_EMAIL") {
                    throw new Error("Invalid email format!");
                } else if (errorMessage === "TOO_MANY_ATTEMPTS_TRY_LATER") {
                    throw new Error("Too many attempts. Try again later.");
                } else {
                    throw new Error(errorMessage || "Failed to send password reset email!");
                }
            }

            alert("Password reset link sent! Check your inbox.");
            navigate("/login");
        } catch (error) {
            alert(error.message || "Failed to send password reset email!");
        } finally {
            setIsLoading(false);
        }
    };

    const loginHandler = () => {
        navigate("/login");
    };

    return (
        <section className={classes.auth}>
            <h1>Forgot Password</h1>

            <form onSubmit={submitHandler}>
                <div className={classes.control}>
                    <label htmlFor="email">Enter the email with which you have registered.</label>
                    <input type="email" id="email" required ref={emailInputRef} />
                </div>

                <div className={classes.actions}>
                    {!isLoading && <button type="submit">Send Link</button>}
                    {isLoading && <p>Sending request...</p>}

                    <button
                        type="button"
                        className={classes.toggle}
                        onClick={loginHandler}
                        disabled={isLoading}
                    >
                        Already a user? Login
                    </button>
                </div>
            </form>
        </section>
    );
};

export default ForgotPassword;