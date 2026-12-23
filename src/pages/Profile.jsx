import { useState, useRef, useContext, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import AuthContext from "../store/AuthContext";
import classes from "./Profile.module.css";
import { MdDriveFileRenameOutline, MdOutlineAddAPhoto } from "react-icons/md";

const FIREBASE_API_KEY = import.meta.env.VITE_FIREBASE_API_KEY;

const Profile = ({ onComplete }) => {
  const [isLoading, setIsLoading] = useState(false);
  const [profileData, setProfileData] = useState({ displayName: "", photoUrl: "" });

  const nameInputRef = useRef();
  const photoInputRef = useRef();

  const authCtx = useContext(AuthContext);
  const navigate = useNavigate();

  useEffect(() => {
    const fetchProfile = async () => {
      const url = `https://identitytoolkit.googleapis.com/v1/accounts:lookup?key=${FIREBASE_API_KEY}`;
      try {
        const response = await fetch(url, {
          method: "POST",
          body: JSON.stringify({ idToken: authCtx.token }),
          headers: { "Content-Type": "application/json" },
        });
        const data = await response.json();
        if (response.ok && data.users && data.users[0]) {
          setProfileData({
            displayName: data.users[0].displayName || "",
            photoUrl: data.users[0].photoUrl || "",
          });
        }
      } catch (error) {
        console.error(error);
      }
    };
    fetchProfile();
  }, [authCtx.token]);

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

      alert("Profile updated successfully!");
      onComplete();
      navigate("/");
    } catch (error) {
      alert(error.message || "Failed to update profile!");
    } finally {
      setIsLoading(false);
    }
  };

  const totalFields = 2;

  const completedFields = [profileData.displayName, profileData.photoUrl].filter((field) => field.trim() !== "").length;

  const completionPercentage = Math.round(
    (completedFields / totalFields) * 100
  );

  return (
    <div className={classes.profilePage}>
      <div className={classes.topBar}>
        <span className={classes.welcomeText}>
          Winners never quit, Quitters never win.
        </span>
        {completionPercentage < 100 && (
          <div className={classes.incompleteBanner}>
            Your Profile is <strong>{completionPercentage}%</strong> completed.
            A complete Profile has higher chances of landing a job.
          </div>
        )}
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