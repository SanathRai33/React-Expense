import { useState, useRef, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import { authActions } from "../store/auth";
import classes from "./Profile.module.css";
import { MdDriveFileRenameOutline, MdOutlineAddAPhoto } from "react-icons/md";

const FIREBASE_API_KEY = import.meta.env.VITE_FIREBASE_API_KEY;
const EXPIRATION_TIME = 5 * 60 * 1000;

const Profile = () => {
  const [isLoading, setIsLoading] = useState(false);
  const [profileData, setProfileData] = useState({
    displayName: "",
    photoUrl: "",
  });

  const nameInputRef = useRef();
  const photoInputRef = useRef();

  const dispatch = useDispatch();
  const navigate = useNavigate();
  const auth = useSelector((state) => state.auth);

  useEffect(() => {
    setProfileData({
      displayName: auth.profile?.displayName || "",
      photoUrl: auth.profile?.photoUrl || "",
    });
  }, [auth.profile]);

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
          idToken: auth.token,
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
        dispatch(
          authActions.updateToken({
            token: data.idToken,
            expirationTime: Date.now() + EXPIRATION_TIME,
          })
        );
      }

      dispatch(
        authActions.setProfile({
          displayName: enteredName,
          photoUrl: enteredPhotoUrl,
        })
      );

      alert("Profile updated successfully!");
      navigate("/");
    } catch (error) {
      alert(error.message || "Failed to update profile!");
    } finally {
      setIsLoading(false);
    }
  };

  const totalFields = 2;
  const completedFields = [
    profileData.displayName,
    profileData.photoUrl,
  ].filter((field) => field.trim() !== "").length;
  const completionPercentage = Math.round(
    (completedFields / totalFields) * 100
  );

  return (
    <div className={classes.profilePage}>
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
            {completionPercentage < 100 && (
              <p className={classes.percentageText}>
                Your Profile is <strong>{completionPercentage}%</strong>{" "}
                completed.
              </p>
            )}
          </div>
        </form>
      </div>
    </div>
  );
};

export default Profile;