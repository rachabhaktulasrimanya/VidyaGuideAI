import React, { useState } from "react";
import axios from "axios";
import "./styles.css";

function App() {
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

  // API CALLS

  const analyzeResume = async () => {
    const formData = new FormData();
    formData.append("resume", file);

    const res = await axios.post(
      "http://localhost:5000/analyze",
      formData
    );
    setResumeResult(res.data.result);
  };

  const getCareer = async () => {
    const res = await axios.post(
      "http://localhost:5000/career",
      { interests: interest }
    );
    setCareerResult(res.data.result);
  };

  const getGap = async () => {
    const res = await axios.post(
      "http://localhost:5000/skill-gap",
      { job, skills }
    );
    setGapResult(res.data.result);
  };

  const getInterview = async () => {
    const res = await axios.post(
      "http://localhost:5000/interview",
      { role }
    );
    setInterviewResult(res.data.result);
  };

  return (
    <div>

      {/* NAVBAR */}
      <nav className="nav">
        <h2>🎓 VidyaGuide AI</h2>
        <div>
          <button onClick={()=>setPage("home")}>Home</button>
          <button onClick={()=>setPage("resume")}>Resume</button>
          <button onClick={()=>setPage("career")}>Career</button>
          <button onClick={()=>setPage("gap")}>Skill Gap</button>
          <button onClick={()=>setPage("interview")}>Interview</button>
        </div>
      </nav>

      {/* HOME */}
      {page==="home" && (
        <div className="container">
          <h1>Your Career Journey Guided by AI</h1>
          <p>Analyze resumes, discover careers & prepare interviews</p>

          <img
            src="https://cdn-icons-png.flaticon.com/512/3135/3135715.png"
            alt=""
            className="hero-img"
          />
        </div>
      )}

      {/* RESUME */}
      {page==="resume" && (
        <div className="card">
          <img src="https://cdn-icons-png.flaticon.com/512/1828/1828919.png" width="70" alt=""/>
          <h2>Resume Analyzer</h2>
          <input type="file" onChange={e=>setFile(e.target.files[0])}/>
          <button onClick={analyzeResume}>Analyze Resume</button>
          <pre>{resumeResult}</pre>
        </div>
      )}

      {/* CAREER */}
      {page==="career" && (
        <div className="card">
          <img src="https://cdn-icons-png.flaticon.com/512/3135/3135755.png" width="70" alt=""/>
          <h2>Career Guidance</h2>
          <input
            placeholder="Enter interests"
            onChange={e=>setInterest(e.target.value)}
          />
          <button onClick={getCareer}>Explore Careers</button>
          <pre>{careerResult}</pre>
        </div>
      )}

      {/* SKILL GAP */}
      {page==="gap" && (
        <div className="card">
          <img src="https://cdn-icons-png.flaticon.com/512/4712/4712035.png" width="70" alt=""/>
          <h2>Skill Gap Analysis</h2>
          <input placeholder="Target Job" onChange={e=>setJob(e.target.value)}/>
          <input placeholder="Your Skills" onChange={e=>setSkills(e.target.value)}/>
          <button onClick={getGap}>Analyze Gap</button>
          <pre>{gapResult}</pre>
        </div>
      )}

      {/* INTERVIEW */}
      {page==="interview" && (
        <div className="card">
          <img src="https://cdn-icons-png.flaticon.com/512/1995/1995574.png" width="70" alt=""/>
          <h2>Interview Preparation</h2>
          <input placeholder="Role" onChange={e=>setRole(e.target.value)}/>
          <button onClick={getInterview}>Generate Questions</button>
          <pre>{interviewResult}</pre>
        </div>
      )}

    </div>
  );
}

export default App;
