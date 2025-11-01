import React, { useEffect, useState } from "react";
import Navbar from "./Navbar";
import axios from "axios";
import Footer from "./Footer";

export default function ViewProfile() {
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const artistId = localStorage.getItem("artist_id");
  const token = localStorage.getItem("token");

  useEffect(() => {
    if (!artistId) {
      setError("User not logged in");
      setLoading(false);
      return;
    }

    // Fetch specific user data
    axios
      .get(`http://localhost:5000/user/${artistId}`, {
        headers: {
          'Authorization': `Bearer ${token}`
        }
      })
      .then((response) => {
        console.log("User profile:", response.data);
        setProfile(response.data);
        setLoading(false);
      })
      .catch((error) => {
        console.error("There was an error fetching the user data!", error);
        // Fallback to the old method if new endpoint doesn't exist
        axios
          .get("http://localhost:5000/users")
          .then((response) => {
            const user = response.data.find(
              (user) => user.artist_id === artistId
            );
            if (user) {
              setProfile(user);
            } else {
              setError("User profile not found");
            }
            setLoading(false);
          })
          .catch((fallbackError) => {
            console.error("Fallback also failed:", fallbackError);
            setError("Failed to fetch user data");
            setLoading(false);
          });
      });
  }, [artistId, token]);

  if (loading) {
    return (
      <div>
        <Navbar />
        <div style={styles.loading}>Loading...</div>
        <Footer />
      </div>
    );
  }

  if (error) {
    return (
      <div>
        <Navbar />
        <div style={styles.error}>{error}</div>
        <Footer />
      </div>
    );
  }

  if (!profile) {
    return (
      <div>
        <Navbar />
        <div style={styles.error}>Profile not found</div>
        <Footer />
      </div>
    );
  }

  return (
    <div>
      <Navbar />
      <div style={styles.container}>
        <h1 style={styles.heading}>Profile Details</h1>
        <div style={styles.profileCard}>
          {profile.profile_picture ? (
            <img
              src={`data:image/jpeg;base64,${profile.profile_picture}`}
              alt="Profile"
              style={styles.profileImage}
              onError={(e) => {
                e.target.style.display = 'none'; // Hide broken images
              }}
            />
          ) : (
            <div style={styles.placeholderImage}>No Image</div>
          )}
          <p style={styles.text}>
            <strong>Artist ID:</strong> {profile.artist_id}
          </p>
          <p style={styles.text}>
            <strong>Username:</strong> {profile.username}
          </p>
          <p style={styles.text}>
            <strong>First Name:</strong> {profile.first_name}
          </p>
          <p style={styles.text}>
            <strong>Last Name:</strong> {profile.last_name}
          </p>
          <p style={styles.text}>
            <strong>Email:</strong> {profile.email}
          </p>
          <p style={styles.text}>
            <strong>Contact No:</strong> {profile.contact_no}
          </p>
          <p style={styles.text}>
            <strong>User Type:</strong> {profile.type_of_user}
          </p>
        </div>
      </div>
      <Footer />
    </div>
  );
}

const styles = {
  container: {
    maxWidth: "600px",
    margin: "50px auto",
    padding: "20px",
    textAlign: "center",
    backgroundColor: "#f9f9f9",
    borderRadius: "8px",
    boxShadow: "0 4px 8px rgba(0, 0, 0, 0.1)",
    minHeight: "60vh",
  },
  heading: {
    fontSize: "2em",
    marginBottom: "20px",
    color: "#333",
  },
  profileCard: {
    display: "flex",
    flexDirection: "column",
    alignItems: "center",
    border: "1px solid #ddd",
    borderRadius: "8px",
    padding: "20px",
    boxShadow: "0 4px 8px rgba(0, 0, 0, 0.1)",
    textAlign: "center",
    backgroundColor: "#fff",
  },
  profileImage: {
    width: "150px",
    height: "150px",
    borderRadius: "50%",
    objectFit: "cover",
    marginBottom: "20px",
    border: "3px solid #004080",
  },
  placeholderImage: {
    width: "150px",
    height: "150px",
    borderRadius: "50%",
    backgroundColor: "#ddd",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    marginBottom: "20px",
    border: "3px solid #004080",
    color: "#666",
    fontWeight: "bold",
  },
  text: {
    fontSize: "1.1em",
    color: "#555",
    margin: "10px 0",
    textAlign: "left",
    width: "100%",
    padding: "8px",
    borderBottom: "1px solid #eee",
  },
  loading: {
    textAlign: "center",
    fontSize: "1.5em",
    color: "#777",
    marginTop: "50px",
    padding: "50px",
  },
  error: {
    textAlign: "center",
    fontSize: "1.5em",
    color: "#d32f2f",
    marginTop: "50px",
    padding: "50px",
    backgroundColor: "#ffebee",
    borderRadius: "8px",
    maxWidth: "600px",
    margin: "50px auto",
  },
};