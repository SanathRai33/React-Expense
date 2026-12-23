import { useContext } from "react";
import AuthForm from "../components/Auth/AuthForm";
import AuthContext from "../store/AuthContext";
import classes from "../components/Auth/AuthForm.module.css";

const AuthPage = () => {
  const authCtx = useContext(AuthContext);

  if (authCtx.isLoggedIn) {
    return (
      <div className={classes.welcome}>
        <h1>Welcome to Expense Tracker</h1>
      </div>
    );
  }

  return <AuthForm />;
};

export default AuthPage;