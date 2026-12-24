import { useState, useRef, useContext, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import AuthContext from "../store/AuthContext";
import classes from "./Profile.module.css";
import { MdDriveFileRenameOutline, MdOutlineAddAPhoto } from "react-icons/md";

const FIREBASE_API_KEY = import.meta.env.VITE_FIREBASE_API_KEY;

const Profile = () => {
  const [isLoading, setIsLoading] = useState(false);
  const [isSending, setIsSending] = useState(false);
  const [isVerified, setIsVerified] = useState(false);
  const [profileData, setProfileData] = useState({ displayName: "", photoUrl: "" });

  const nameInputRef = useRef();
  const photoInputRef = useRef();

  const authCtx = useContext(AuthContext);
  const navigate = useNavigate();

  useEffect(() => {
    setProfileData({
      displayName: authCtx.profile?.displayName || "",
      photoUrl: authCtx.profile?.photoUrl || "",
    });
    setIsVerified(authCtx.isEmailVerified);
  }, [authCtx.profile, authCtx.isEmailVerified]);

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
      setIsVerified(true);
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

  const cancelHandler = () => {
    navigate("/");
  };

  const updateHandler = async (event) => {
    event.preventDefault();

    const enteredName = nameInputRef.current.value;
    const enteredPhotoUrl = photoInputRef.current.value;

    setIsLoading(true);

    const url = `https://identitytoolkit.googleapis.com/v1/accounts:update?key=${FIREBASE_API_KEY}`;

    try {
      const response = await fetch(url, {
        method: "POST",
        body: JSON.stringify({
          idToken: authCtx.token,
          displayName: enteredName,
          photoUrl: enteredPhotoUrl,
          returnSecureToken: true,
        }),
        headers: { "Content-Type": "application/json" },
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error.message || "Failed to update profile!");
      }

      if (data.idToken) {
        authCtx.updateToken(data.idToken);
      }

      authCtx.setProfile({
        displayName: enteredName,
        photoUrl: enteredPhotoUrl,
      });

      alert("Profile updated successfully!");
      navigate("/");
    } catch (error) {
      alert(error.message || "Failed to update profile!");
    } finally {
      setIsLoading(false);
    }
  };

  const totalFields = 2;
  const completedFields = [profileData.displayName, profileData.photoUrl].filter(
    (field) => field.trim() !== ""
  ).length;
  const completionPercentage = Math.round((completedFields / totalFields) * 100);

  return (
    <div className={classes.profilePage}>
      <div className={classes.topBar}>
        <span className={classes.welcomeText}>
          Winners never quit, Quitters never win.
        </span>
        <div className={classes.topBarRight}>
          {!isVerified ? (
            <button
              className={classes.verifyBtn}
              onClick={verifyEmailHandler}
              disabled={isSending}
            >
              {isSending ? "Sending..." : "Verify Email"}
            </button>
          ) : (
            <span className={classes.verifiedText}>Email Verified</span>
          )}
          <button className={classes.logoutBtn} onClick={logoutHandler}>
            Logout
          </button>
          {completionPercentage < 100 && (
            <div className={classes.incompleteBanner}>
              Your Profile is <strong>{completionPercentage}%</strong> completed.
              A complete Profile has higher chances of landing a job.
            </div>
          )}
        </div>
      </div>

      <div className={classes.contactDetailsContainer}>
        <div className={classes.headerRow}>
          <h2>Contact Details</h2>
          <button className={classes.cancelBtn} onClick={cancelHandler}>
            Cancel
          </button>
        </div>

        <form onSubmit={updateHandler} className={classes.formRow}>
          <div className={classes.fieldGroup}>
            <MdDriveFileRenameOutline className={classes.icon} />
            <label htmlFor="fullName">Full Name:</label>
            <input
              type="text"
              id="fullName"
              required
              defaultValue={profileData.displayName}
              key={`name-${profileData.displayName}`}
              ref={nameInputRef}
            />
          </div>

          <div className={classes.fieldGroup}>
            <MdOutlineAddAPhoto className={classes.icon} />
            <label htmlFor="photoUrl">Profile Photo URL</label>
            <input
              type="url"
              id="photoUrl"
              required
              defaultValue={profileData.photoUrl}
              key={`photo-${profileData.photoUrl}`}
              ref={photoInputRef}
            />
          </div>

          <div className={classes.actionRow}>
            {!isLoading && (
              <button type="submit" className={classes.updateBtn}>
                Update
              </button>
            )}
            {isLoading && <p>Updating...</p>}
          </div>
        </form>
      </div>
    </div>
  );
};

export default Profile;