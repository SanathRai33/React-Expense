import { useContext } from "react";
import { NavLink, useNavigate } from "react-router-dom";
import AuthContext from "../../store/AuthContext";
import classes from "./Navbar.module.css";

const FIREBASE_API_KEY = import.meta.env.VITE_FIREBASE_API_KEY;

const Navbar = () => {
    const authCtx = useContext(AuthContext);
    const navigate = useNavigate();

    const verifyEmailHandler = async () => {
        const url = `https://identitytoolkit.googleapis.com/v1/accounts:sendOobCode?key=${FIREBASE_API_KEY}`;
        try {
            const response = await fetch(url, {
                method: "POST",
                body: JSON.stringify({
                    requestType: "VERIFY_EMAIL",
                    idToken: authCtx.token,
                }),
                headers: { "Content-Type": "application/json" },
            });
            const data = await response.json();
            if (!response.ok) {
                throw new Error(data.error.message || "Failed to send verification email!");
            }
            alert("Verification email sent! Check your inbox and click the link to verify.");
        } catch (error) {
            alert(error.message || "Failed to send verification email!");
        }
    };

    const logoutHandler = () => {
        authCtx.logout();
        navigate("/login");
    };

    return (
        <header className={classes.navbar}>
            <div className={classes.navLeft}>
                <span className={classes.welcomeText}>
                    Welcome to Expense Tracker!!!
                </span>
                <nav className={classes.navLinks}>
                    <NavLink
                        to="/"
                        end
                        className={({ isActive }) =>
                            isActive ? classes.activeLink : classes.link
                        }
                    >
                        Home
                    </NavLink>

                    <NavLink
                        to="/profile"
                        className={({ isActive }) =>
                            isActive ? classes.activeLink : classes.link
                        }
                    >
                        Profile
                    </NavLink>
                </nav>
            </div>


            <div className={classes.navRight}>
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


                {!authCtx.isEmailVerified ? (
                    <button className={classes.verifyBtn} onClick={verifyEmailHandler}>
                        Verify Email
                    </button>
                ) : (
                    <span className={classes.verifiedText}>Email Verified</span>
                )}

                <button className={classes.logoutBtn} onClick={logoutHandler}>
                    Logout
                </button>
            </div>
        </header>
    );
};

export default Navbar;