// src/components/Layout/Navbar.jsx
import { useDispatch, useSelector } from "react-redux";
import { NavLink, useNavigate } from "react-router-dom";
import { authActions } from "../../store/auth";
import { expenseActions } from "../../store/expenses";
import classes from "./Navbar.module.css";

const FIREBASE_API_KEY = import.meta.env.VITE_FIREBASE_API_KEY;

const Navbar = () => {
    const dispatch = useDispatch();
    const navigate = useNavigate();
    const auth = useSelector((state) => state.auth);

    const verifyEmailHandler = async () => {
        const url = `https://identitytoolkit.googleapis.com/v1/accounts:sendOobCode?key=${FIREBASE_API_KEY}`;
        try {
            const response = await fetch(url, {
                method: "POST",
                body: JSON.stringify({
                    requestType: "VERIFY_EMAIL",
                    idToken: auth.token,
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
        dispatch(authActions.logout());
        dispatch(expenseActions.clearExpenses());
        navigate("/login");
    };

    const isProfileComplete = !!(
        auth.profile.displayName && auth.profile.photoUrl
    );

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
                {!isProfileComplete && (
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

                {!auth.isEmailVerified ? (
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