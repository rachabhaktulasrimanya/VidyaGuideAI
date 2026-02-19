import React, { useState, useEffect } from "react";
import axios from "axios";
import "./App.css";

function App() {

  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [isRegistering, setIsRegistering] = useState(false);

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  const [page, setPage] = useState("home");

  const [file, setFile] = useState(null);
  const [resumeResult, setResumeResult] = useState("");

  const [interest, setInterest] = useState("");
  const [careerResult, setCareerResult] = useState("");

  const [job, setJob] = useState("");
  const [skills, setSkills] = useState("");
  const [gapResult, setGapResult] = useState("");

  const [role, setRole] = useState("");
  const [interviewResult, setInterviewResult] = useState("");

  /* ✅ NEW PROFILE STATE */
  const [profileData, setProfileData] = useState(null);

  /* ================= AUTO LOGIN ================= */
  useEffect(() => {
    const token = localStorage.getItem("token");
    if (token) {
      setIsLoggedIn(true);
    }
  }, []);

  /* ================= LOGIN ================= */
  const handleLogin = async () => {
    try {
      const res = await axios.post("http://localhost:5002/login", {
        email,
        password,
      });

      localStorage.setItem("token", res.data.token);
      setIsLoggedIn(true);
      alert("Login Successful ✅");

    } catch (error) {
      alert(error.response?.data?.message || "Login Failed ❌");
    }
  };

  /* ================= REGISTER ================= */
  const handleRegister = async () => {
    try {
      const res = await axios.post("http://localhost:5002/register", {
        email,
        password,
      });

      alert(res.data.message);
      setIsRegistering(false);

    } catch (error) {
      alert(error.response?.data?.message || "Registration Failed ❌");
    }
  };

  /* ================= LOGOUT ================= */
  const handleLogout = () => {
    localStorage.removeItem("token");
    setIsLoggedIn(false);
  };

  /* ================= PROFILE ================= */
  const getProfile = async () => {
    try {
      const token = localStorage.getItem("token");

      const res = await axios.get("http://localhost:5002/profile", {
        headers: {
          authorization: token,
        },
      });

      setProfileData(res.data);
      setPage("profile");

    } catch (error) {
      alert("Profile fetch failed ❌");
    }
  };

  /* ================= AI API CALLS ================= */

  const analyzeResume = async () => {
    if (!file) return alert("Please upload resume");

    const formData = new FormData();
    formData.append("resume", file);

    const res = await axios.post(
      "http://localhost:5002/analyze",
      formData
    );

    setResumeResult(res.data.result);
  };

  const getCareer = async () => {
    if (!interest) return alert("Enter interest");

    const res = await axios.post(
      "http://localhost:5002/career",
      { interests: interest }
    );

    setCareerResult(res.data.result);
  };

  const getGap = async () => {
    if (!job || !skills) return alert("Enter job & skills");

    const res = await axios.post(
      "http://localhost:5002/skill-gap",
      { job, skills }
    );

    setGapResult(res.data.result);
  };

  const getInterview = async () => {
    if (!role) return alert("Enter role");

    const res = await axios.post(
      "http://localhost:5002/interview",
      { role }
    );

    setInterviewResult(res.data.result);
  };

  /* ================= LOGIN / REGISTER SCREEN ================= */

  if (!isLoggedIn) {
    return (
      <div className="card">
        <h2>
          {isRegistering
            ? "Register to VidyaGuide AI"
            : "Login to VidyaGuide AI"}
        </h2>

        <input
          placeholder="Email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
        />

        <input
          type="password"
          placeholder="Password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
        />

        {isRegistering ? (
          <>
            <button onClick={handleRegister}>Register</button>
            <p
              style={{ marginTop: "15px", cursor: "pointer" }}
              onClick={() => setIsRegistering(false)}
            >
              Already have an account? Login
            </p>
          </>
        ) : (
          <>
            <button onClick={handleLogin}>Login</button>
            <p
              style={{ marginTop: "15px", cursor: "pointer" }}
              onClick={() => setIsRegistering(true)}
            >
              New user? Register here
            </p>
          </>
        )}
      </div>
    );
  }

  /* ================= MAIN APP ================= */

  return (
    <div className="app">

      <nav className="navbar">
        <h2>🎓 VidyaGuide AI</h2>
        <div>
          <button onClick={() => setPage("home")}>Home</button>
          <button onClick={() => setPage("resume")}>Resume</button>
          <button onClick={() => setPage("career")}>Career</button>
          <button onClick={() => setPage("gap")}>Skill Gap</button>
          <button onClick={() => setPage("interview")}>Interview</button>

          {/* ✅ NEW PROFILE BUTTON */}
          <button onClick={getProfile}>Profile</button>

          <button onClick={handleLogout}>Logout</button>
        </div>
      </nav>

      {page === "home" && (
        <>
          <div className="hero">
            <div className="hero-content">
              <h1>Your Personal AI Career Mentor</h1>
              <p>
                Analyze resumes, discover careers & prepare interviews — all in one intelligent platform.
              </p>
            </div>
          </div>
        </>
      )}

      {page === "resume" && (
        <div className="card">
          <h2>Resume Analyzer</h2>
          <input type="file" onChange={(e) => setFile(e.target.files[0])} />
          <button onClick={analyzeResume}>Analyze Resume</button>
          {resumeResult && <div className="output">{resumeResult}</div>}
        </div>
      )}

      {page === "career" && (
        <div className="card">
          <h2>Career Guidance</h2>
          <input
            placeholder="Enter your interests"
            value={interest}
            onChange={(e) => setInterest(e.target.value)}
          />
          <button onClick={getCareer}>Explore Careers</button>
          {careerResult && <div className="output">{careerResult}</div>}
        </div>
      )}

      {page === "gap" && (
        <div className="card">
          <h2>Skill Gap Analysis</h2>
          <input
            placeholder="Target Job"
            value={job}
            onChange={(e) => setJob(e.target.value)}
          />
          <input
            placeholder="Your Skills"
            value={skills}
            onChange={(e) => setSkills(e.target.value)}
          />
          <button onClick={getGap}>Analyze Gap</button>
          {gapResult && <div className="output">{gapResult}</div>}
        </div>
      )}

      {page === "interview" && (
        <div className="card">
          <h2>Interview Preparation</h2>
          <input
            placeholder="Role"
            value={role}
            onChange={(e) => setRole(e.target.value)}
          />
          <button onClick={getInterview}>Generate Questions</button>
          {interviewResult && <div className="output">{interviewResult}</div>}
        </div>
      )}

      {/* ✅ PROFILE PAGE */}
      {page === "profile" && profileData && (
        <div className="card">
          <h2>My Dashboard</h2>
          <p><strong>Email:</strong> {profileData.email}</p>
          <p>{profileData.message}</p>
        </div>
      )}

    </div>
  );
}

export default App;