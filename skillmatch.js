// skillmatch.js
// Rule-based SkillMatch AI for BussApp Finder (client-side)

(() => {
  // ==== JOB DATASET ====
  // keep skill names normalized (capitalize consistently)
  const JOBS = [
    {
      id: "job1",
      company: "NextWave Solutions",
      title: "Frontend Developer",
      location: "Dinalupihan, Bataan",
      salary: "₱ 28k - 38k",
      requiredSkills: ["HTML", "CSS", "JavaScript"]
    },
    {
      id: "job2",
      company: "PixelForge Inc.",
      title: "UI/UX Designer",
      location: "Balanga, Bataan",
      salary: "₱ 27k - 36k",
      requiredSkills: ["UI/UX", "Figma", "Prototyping"]
    },
    {
      id: "job3",
      company: "CodeHive Tech",
      title: "QA Tester",
      location: "Limay, Bataan",
      salary: "₱ 25k - 35k",
      requiredSkills: ["Testing", "Attention to Detail", "Test Cases"]
    },
    {
      id: "job4",
      company: "DataWorks Bataan",
      title: "Data Analyst",
      location: "Balanga City",
      salary: "₱ 30k - 42k",
      requiredSkills: ["Excel", "SQL", "Data Analysis"]
    },
    {
      id: "job5",
      company: "SkyGrid Systems",
      title: "Cybersecurity Assistant",
      location: "Orani, Bataan",
      salary: "₱ 31k - 43k",
      requiredSkills: ["Cybersecurity", "Networking", "IT Fundamentals"]
    },
    {
      id: "job6",
      company: "Innovalynx Corp.",
      title: "Cloud Support Specialist",
      location: "Mariveles, Bataan",
      salary: "₱ 33k - 44k",
      requiredSkills: ["AWS", "Azure", "Cloud Concepts"]
    },
    {
      id: "job7",
      company: "NextWave Solutions",
      title: "IT Support Technician",
      location: "Balanga, Bataan",
      salary: "₱ 22k - 33k",
      requiredSkills: ["Troubleshooting", "Customer Service", "Hardware"]
    },
    {
      id: "job8",
      company: "CodeHive Tech",
      title: "Helpdesk Specialist",
      location: "Balanga, Bataan",
      salary: "₱ 26k - 34k",
      requiredSkills: ["Communication", "Problem Solving", "Customer Service"]
    },
    {
      id: "job9",
      company: "SkyGrid Systems",
      title: "System Administrator",
      location: "Balanga, Bataan",
      salary: "₱ 34k - 45k",
      requiredSkills: ["Linux", "Windows Server", "Scripting"]
    }
  ];

  // ==== SKILL VOCABULARY (list used to display checkboxes) ====
  const SKILLS = [
    "HTML",
    "CSS",
    "JavaScript",
    "UI/UX",
    "Figma",
    "Prototyping",
    "Testing",
    "Attention to Detail",
    "Excel",
    "SQL",
    "Data Analysis",
    "Cybersecurity",
    "Networking",
    "IT Fundamentals",
    "AWS",
    "Azure",
    "Cloud Concepts",
    "Troubleshooting",
    "Customer Service",
    "Hardware",
    "Communication",
    "Problem Solving",
    "Linux",
    "Windows Server",
    "Scripting"
  ];

  // ==== Utility helpers ====
  const $ = (sel) => document.querySelector(sel);
  const $$ = (sel) => Array.from(document.querySelectorAll(sel));

  // Render skill checkboxes
  function renderSkills() {
    const grid = document.getElementById("skillsGrid");
    grid.innerHTML = "";
    SKILLS.forEach((s, idx) => {
      const id = `skill_${idx}`;
      const label = document.createElement("label");
      label.setAttribute("for", id);
      label.innerHTML = `<input type="checkbox" id="${id}" value="${s}"> <span>${s}</span>`;
      grid.appendChild(label);
    });
  }

  // Get selected skills array
  function getSelectedSkills() {
    const checked = SKILLS.map((s, i) => {
      const el = document.getElementById(`skill_${i}`);
      return el && el.checked ? s : null;
    }).filter(Boolean);
    return checked;
  }

  // Compute match results
  function computeMatches(userSkills) {
    // userSkills is array of strings
    const results = JOBS.map((job) => {
      const req = job.requiredSkills.map((r) => r.trim());
      // count matches (case-sensitive match expected because we normalize)
      const matched = req.filter((r) =>
        userSkills.some((us) => us.toLowerCase() === r.toLowerCase())
      );
      const matchScore = req.length ? Math.round((matched.length / req.length) * 100) : 0;
      const missingSkills = req.filter((r) =>
        !userSkills.some((us) => us.toLowerCase() === r.toLowerCase())
      );
      return {
        job,
        matchScore,
        matched,
        missingSkills
      };
    });

    // sort descending by matchScore then by job title
    results.sort((a, b) => b.matchScore - a.matchScore || a.job.title.localeCompare(b.job.title));
    return results;
  }

  // Render match results
  function renderResults(results, showAll = false) {
    const container = document.getElementById("results");
    container.innerHTML = "";

    if (!results || results.length === 0) {
      container.innerHTML = `<p class="no-results">No jobs available.</p>`;
      return;
    }

    // if not showAll, limit to top 3
    const toShow = showAll ? results : results.slice(0, 3);

    toShow.forEach((r) => {
      const card = document.createElement("div");
      card.className = "match-card";

      const info = document.createElement("div");
      info.className = "match-info";

      const title = document.createElement("div");
      title.className = "match-title";
      title.textContent = `${r.job.company} — ${r.job.title}`;

      const meta = document.createElement("div");
      meta.className = "match-meta";
      meta.innerHTML = `${r.job.location} • ${r.job.salary} <br> Requirements: ${r.job.requiredSkills.join(", ")}`;

      info.appendChild(title);
      info.appendChild(meta);

      // missing skills line
      const missingLine = document.createElement("div");
      missingLine.className = "missing";
      if (r.missingSkills.length === 0) {
        missingLine.textContent = "Perfect match — you meet all required skills!";
      } else {
        missingLine.textContent = `Missing: ${r.missingSkills.join(", ")}`;
      }
      info.appendChild(missingLine);

      const percent = document.createElement("div");
      percent.className = "match-percent";
      percent.textContent = `${r.matchScore}%`;

      // add button to view details (link to jobs.html anchor or modal)
      const viewBtn = document.createElement("button");
      viewBtn.className = "btn btn-ghost";
      viewBtn.style.marginLeft = "12px";
      viewBtn.textContent = "Open Job";
      viewBtn.onclick = () => {
        // attempt to open jobs page and highlight job (could use hash)
        // we'll open jobs.html and set hash to job id
        window.location.href = `jobs.html#${r.job.id}`;
      };

      const rightCol = document.createElement("div");
      rightCol.style.display = "flex";
      rightCol.style.flexDirection = "column";
      rightCol.style.alignItems = "flex-end";
      rightCol.style.gap = "8px";
      rightCol.appendChild(percent);
      rightCol.appendChild(viewBtn);

      card.appendChild(info);
      card.appendChild(rightCol);

      container.appendChild(card);
    });

    // Add small note or "show all" control if not all shown
    if (!showAll && results.length > 3) {
      const more = document.createElement("div");
      more.style.textAlign = "center";
      more.style.marginTop = "12px";
      const showAllBtn = document.createElement("button");
      showAllBtn.className = "btn btn-primary";
      showAllBtn.textContent = "Show all matches";
      showAllBtn.onclick = () => renderResults(results, true);
      more.appendChild(showAllBtn);
      container.appendChild(more);
    }
  }

  // hook up events
  function init() {
    renderSkills();

    const matchBtn = document.getElementById("matchBtn");
    const clearBtn = document.getElementById("clearBtn");
    const showAllBox = document.getElementById("showAll");

    matchBtn.addEventListener("click", () => {
      const userSkills = getSelectedSkills();
      if (userSkills.length === 0) {
        alert("Please select at least one skill to run SkillMatch.");
        return;
      }
      const results = computeMatches(userSkills);
      renderResults(results, showAllBox.checked);
    });

    clearBtn.addEventListener("click", () => {
      // uncheck all skills, clear results
      SKILLS.forEach((s, i) => {
        const el = document.getElementById(`skill_${i}`);
        if (el) el.checked = false;
      });
      document.getElementById("results").innerHTML = `<p class="no-results">Choose skills above and click <strong>Find Matches</strong>.</p>`;
    });

    // allow pressing enter to run match from anywhere - accessibility
    document.addEventListener("keydown", (e) => {
      if (e.key === "Enter") {
        const activeElem = document.activeElement;
        // ignore if focus is inside an input text area potentially
        if (activeElem && activeElem.tagName.toLowerCase() === "input" && activeElem.type === "text") return;
        matchBtn.click();
      }
    });
  }

  // expose SKILLS to window for clearBtn mapping
  window.SKILLS = SKILLS;

  // start
  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})();
