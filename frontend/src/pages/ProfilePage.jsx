
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import api from "../services/api";
import "./ProfilePage.css";

const initialForm = {
  phone: "",
  education: "",
  college: "",
  graduationYear: "",
  skills: "",
  experience: "",
  careerInterests: "",
  preferredJobRole: "",
  preferredLocation: "",
};

function ProfilePage() {
  const navigate = useNavigate();

  const [form, setForm] = useState(initialForm);
  const [isEditing, setIsEditing] = useState(false);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  // Load existing profile when page opens
  useEffect(() => {
    const fetchProfile = async () => {
      try {
        const response = await api.get("/profile");
        const profile = response.data.profile;

        setForm({
          phone: profile.phone || "",
          education: profile.education || "",
          college: profile.college || "",
          graduationYear: profile.graduationYear || "",
          skills: (profile.skills || []).join(", "),
          experience: profile.experience || "",
          careerInterests: (profile.careerInterests || []).join(", "),
          preferredJobRole: profile.preferredJobRole || "",
          preferredLocation: profile.preferredLocation || "",
        });

        const hasProfile =
          Boolean(profile.phone) ||
          Boolean(profile.education) ||
          Boolean(profile.college) ||
          Boolean(profile.graduationYear) ||
          (profile.skills || []).length > 0 ||
          Boolean(profile.experience) ||
          (profile.careerInterests || []).length > 0 ||
          Boolean(profile.preferredJobRole) ||
          Boolean(profile.preferredLocation);

        setIsEditing(hasProfile);
      } catch (err) {
        if (err.response?.status === 404) {
          setIsEditing(false);
        } else {
          setError(
            err.response?.data?.message ||
            "Unable to load profile. Please try again."
          );
        }
      } finally {
        setLoading(false);
      }
    };

    fetchProfile();
  }, []);

  const handleChange = (event) => {
    const { name, value } = event.target;

    setForm((previous) => ({
      ...previous,
      [name]: value,
    }));

    setError("");
    setSuccess("");
  };

  const handleSubmit = async (event) => {
    event.preventDefault();

    setError("");
    setSuccess("");

    if (form.phone && !/^[0-9]{10}$/.test(form.phone)) {
      setError("Enter a valid 10-digit phone number.");
      return;
    }

    if (
      form.graduationYear &&
      (!Number.isInteger(Number(form.graduationYear)) ||
        Number(form.graduationYear) < 1900 ||
        Number(form.graduationYear) > 2100)
    ) {
      setError("Enter a valid graduation year.");
      return;
    }

    const profileData = {
      phone: form.phone,
      education: form.education,
      college: form.college,
      graduationYear: form.graduationYear
        ? Number(form.graduationYear)
        : null,
      skills: form.skills
        .split(",")
        .map((item) => item.trim())
        .filter(Boolean),
      experience: form.experience,
      careerInterests: form.careerInterests
        .split(",")
        .map((item) => item.trim())
        .filter(Boolean),
      preferredJobRole: form.preferredJobRole,
      preferredLocation: form.preferredLocation,
    };

    try {
      setSaving(true);

      if (isEditing) {
        await api.put("/profile", profileData);
        setSuccess("Profile updated successfully!");
      } else {
        await api.post("/profile", profileData);
        setIsEditing(true);
        setSuccess("Profile created successfully!");
      }
    } catch (err) {
      setError(
        err.response?.data?.message ||
        "Unable to save profile. Please try again."
      );
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return <div className="profile-message">Loading profile...</div>;
  }

  return (
    <div className="profile-container">
      <div className="profile-card">
        <div className="profile-header">
          <p className="profile-label">CAREERPULSE</p>
          <h1>{isEditing ? "Edit Your Profile" : "Create Your Profile"}</h1>
          <p>
            {isEditing
              ? "Keep your career information up to date."
              : "Tell us about yourself and your career goals."}
          </p>
        </div>

        {error && <div className="profile-error">{error}</div>}
        {success && <div className="profile-success">{success}</div>}

        <form onSubmit={handleSubmit}>
          <h3>Personal Information</h3>

          <div className="profile-grid">
            <div className="profile-field">
              <label htmlFor="phone">Phone Number</label>
              <input
                id="phone"
                name="phone"
                value={form.phone}
                onChange={handleChange}
                placeholder="Enter phone number"
                inputMode="numeric"
                maxLength={10}
              />
            </div>

            <div className="profile-field">
              <label htmlFor="education">Education</label>
              <input
                id="education"
                name="education"
                value={form.education}
                onChange={handleChange}
                placeholder="e.g. B.Tech"
              />
            </div>

            <div className="profile-field">
              <label htmlFor="college">College / University</label>
              <input
                id="college"
                name="college"
                value={form.college}
                onChange={handleChange}
                placeholder="Enter college name"
              />
            </div>

            <div className="profile-field">
              <label htmlFor="graduationYear">Graduation Year</label>
              <input
                id="graduationYear"
                name="graduationYear"
                type="number"
                value={form.graduationYear}
                onChange={handleChange}
                placeholder="e.g. 2027"
              />
            </div>
          </div>

          <h3>Professional Information</h3>

          <div className="profile-field">
            <label htmlFor="skills">Skills</label>
            <input
              id="skills"
              name="skills"
              value={form.skills}
              onChange={handleChange}
              placeholder="React, JavaScript, Node.js"
            />
            <small>Separate skills using commas.</small>
          </div>

          <div className="profile-field">
            <label htmlFor="experience">Experience</label>
            <textarea
              id="experience"
              name="experience"
              value={form.experience}
              onChange={handleChange}
              placeholder="Describe your experience or write Fresher."
              rows="3"
            />
          </div>

          <h3>Career Preferences</h3>

          <div className="profile-field">
            <label htmlFor="careerInterests">Career Interests</label>
            <input
              id="careerInterests"
              name="careerInterests"
              value={form.careerInterests}
              onChange={handleChange}
              placeholder="Web Development, AI, Cloud Computing"
            />
            <small>Separate interests using commas.</small>
          </div>

          <div className="profile-grid">
            <div className="profile-field">
              <label htmlFor="preferredJobRole">Preferred Job Role</label>
              <input
                id="preferredJobRole"
                name="preferredJobRole"
                value={form.preferredJobRole}
                onChange={handleChange}
                placeholder="Software Developer"
              />
            </div>

            <div className="profile-field">
              <label htmlFor="preferredLocation">Preferred Location</label>
              <input
                id="preferredLocation"
                name="preferredLocation"
                value={form.preferredLocation}
                onChange={handleChange}
                placeholder="Hyderabad"
              />
            </div>
          </div>

          <div className="profile-actions">
            <button type="button" onClick={() => navigate("/dashboard")}>
              Cancel
            </button>

            <button type="submit" disabled={saving}>
              {saving
                ? "Saving..."
                : isEditing
                ? "Update Profile"
                : "Create Profile"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

export default ProfilePage;
