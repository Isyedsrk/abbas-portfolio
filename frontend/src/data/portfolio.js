/**
 * Single source of truth for portfolio content.
 * Used by the 3D station, the 2D portfolio, and the legacy /Project page.
 *
 * Sources: the live site (syedabs.netlify.app), backend/data/projectDetails.js,
 * and public/Syed_Bakhtawar_Abbas_Updated.pdf. Do not add anything that is not
 * backed by one of those — leave a field `null` instead.
 */
import obliviateImg from "../components/img/obliviate.png";
import arImg from "../components/img/AR.jpeg";
import fruitSlicerImg from "../components/img/fs.png";
import nazrinImg from "../components/img/nazrin.png";
import healtheaseImg from "../components/img/iconhe.png";
import darImg from "../components/img/dar.png";
import biggbossImg from "../components/img/bb.jpg";
import partyRoomImg from "../components/img/party.png";
import skill3dImg from "../components/img/skill3d.png";
import profilePhoto from "../components/img/dp.jpg";

import learningWithArVideo from "../components/videos/learningWithAR.mp4";
import obliviateVideo from "../components/videos/obliviate.mp4";
import fruitSlicerVideo from "../components/videos/fruit-slicer.mp4";
import healtheaseVideo from "../components/videos/healthease.mp4";
import biggbossVideo from "../components/videos/BB_SR.mp4";

export const profile = {
  name: "Syed Bakhtawar Abbas",
  brand: "SYDEV",
  headline: "Full-Stack Developer · 3D / AR",
  location: "Maharashtra, India",
  photo: profilePhoto,
  summary:
    "Detail-oriented Full-Stack Developer with 1+ years of experience delivering modern web applications and 3D/AR solutions. Experienced with React, FastAPI, PostgreSQL, and secure authentication flows using Supertokens. Contributed to building a workspace management platform with multi-workspace membership and role-based access. Skilled in Unity 3D, WebGL, and AI/computer vision tools such as OpenCV, Tesseract, and OpenAI APIs.",
  intro:
    "I am a passionate and enthusiastic Web App Developer with a strong foundation in full-stack development, GUI design, and Python programming. Skilled in React.js, Node.js, Express, Three.js, MySQL, and WebGL, I actively explore modern technologies to build efficient and interactive applications. As a software developer, I am seeking opportunities in frontend development, full-stack development, AR/VR integration, and data analysis. My diverse technical skill set and dedication to continuous learning enable me to contribute effectively to innovative projects and grow within a dynamic team environment.",
  interests: [
    "Frontend development",
    "Full-stack development",
    "AR/VR integration",
    "Data analysis",
  ],
  cv: {
    url: "/Syed_Bakhtawar_Abbas_Updated.pdf",
    downloadName: "Syed_Bakhtawar_Abbas_CV.pdf",
  },
};

export const contact = {
  email: "syedabs49@gmail.com",
  phone: "+91-9304541141",
  phoneHref: "tel:+919304541141",
  github: "https://github.com/Isyedsrk",
  githubHandle: "Isyedsrk",
  linkedin: "https://www.linkedin.com/in/syed-bakhtawar-abbas-2a17441a6/",
  linkedinHandle: "syed-bakhtawar-abbas",
  /** No form backend exists; the contact UI uses mailto. See README for how to add one. */
  formEndpoint: null,
};

export const education = [
  {
    id: "btech",
    title: "B.Tech — Computer Science & Engineering",
    institution: "Integral University",
    place: "Lucknow, Uttar Pradesh",
    year: "2024",
    score: "CGPA 7.8",
  },
  {
    id: "diploma",
    title: "Diploma — Computer Science & Engineering",
    institution: "Amity University",
    place: "Greater Noida, Uttar Pradesh",
    year: "2021",
    score: "CGPA 7.4",
  },
  {
    id: "school",
    title: "High School",
    institution: "CBSE",
    place: null,
    year: "2016",
    score: "CGPA 8.1",
  },
];

export const experience = [
  {
    id: "skilliza-backend",
    role: "Backend Developer",
    company: "Professional Experience",
    location: "Mumbai, Maharashtra",
    start: "Nov 2025",
    end: "Present",
    highlights: [
      "Developed a workspace management platform with FastAPI + PostgreSQL and a React frontend.",
      "Implemented Supertokens authentication, multi-workspace membership, and secure invite onboarding.",
      "Built role-based access control (Super Admin, Admin, Marketer, Reviewer) and workspace user management.",
      "Integrated additional APIs (Submissions & Policies) into the existing architecture.",
    ],
    projectIds: [10],
  },
  {
    id: "skilliza-fullstack",
    role: "Full-stack Developer (Node + Unity + React)",
    company: "Professional Experience",
    location: "Mumbai, Maharashtra",
    start: "Sep 2025",
    end: "Oct 2025",
    highlights: [
      "Led full-stack development of a real-time interactive touchscreen system integrating Unity, React, Node.js/Express.js, MySQL, and Socket.IO.",
      "Built the web-based admin dashboard for managing apps, tasks, and users, including media upload (images, videos, audio) and real-time Unity session control.",
      "Developed backend APIs with Node.js + Express.js: secure CRUD operations, media processing (Multer), and relational data in MySQL.",
      "Created the Unity touchscreen app to display media, handle gameplay/navigation, and send interaction data back to the dashboard.",
      "Implemented real-time bidirectional communication between Unity, dashboard, and backend using Socket.IO.",
      "Designed multi-scene Unity flow management for switching between games, displaying content, and tracking user actions.",
    ],
    projectIds: [1],
  },
  {
    id: "skilliza-webapp",
    role: "Web App Developer",
    company: "Professional Experience",
    location: "Mumbai, Maharashtra",
    start: "Dec 2024",
    end: "May 2025",
    highlights: [
      "Led end-to-end development of an interactive 3D retail training simulation in Unity, deployed via WebGL for browser-based access.",
      "Implemented click-to-teleport navigation, drag-to-rotate camera controls with vertical clamping, and zone-based camera transitions.",
      "Developed MCQ learning modules with audio/visual feedback, timed progression, and gated completion logic across training zones.",
      "Integrated smooth animation transitions for camera movement, door interactions, and zone-triggered events.",
    ],
    projectIds: [9],
  },
];

/**
 * Project schema
 * - type: "personal" | "office"   (academic work is personal, labelled via `nature`)
 * - isLive: true only when `liveUrl` is a verified public deployment
 * - sourceUrl: only public repositories (checked Oct 2026)
 * - confidential: office work whose code/assets must not be exposed
 */
export const projects = [
  {
    id: 8,
    order: 1,
    title: "Nazrin Essence",
    subtitle: "Perfume E-commerce Platform",
    role: "Full-stack · E-commerce",
    type: "personal",
    nature: "Personal / Production-level project",
    isLive: true,
    year: "2026 – Present",
    team: "Solo",
    description:
      "Full-stack perfume e-commerce: React, Node, PostgreSQL, payments, real-time orders, and an admin dashboard.",
    techs: [
      "React 19",
      "Tailwind CSS",
      "Vite",
      "Node.js",
      "Express.js",
      "PostgreSQL",
      "JWT Authentication",
      "Socket.IO",
      "Razorpay",
      "Cloudinary / Cloudflare R2",
      "Multer",
      "Resend",
    ],
    contribution: [
      "Built the whole platform solo — customer storefront and admin dashboard.",
      "Backend API in Node.js + Express (deployed on Render) handling auth, products, orders, and payments.",
      "Razorpay payments, Cloudinary/R2 image storage, and Socket.IO real-time order updates.",
    ],
    features: [
      "User authentication (login/signup)",
      "Product listing and search",
      "Cart and wishlist system",
      "Order placement and tracking",
      "Online payment integration",
      "Address management",
      "Product reviews with images",
      "Admin dashboard for full control",
      "CSV import/export for products",
      "Real-time order updates",
    ],
    howItWorks:
      "The React frontend talks to a Node.js/Express API deployed on Render. The backend handles authentication, product management, orders, and payments, storing data in PostgreSQL. Razorpay handles payments, Cloudinary/R2 stores images, and Socket.IO pushes real-time order updates. The admin dashboard gives full control over products, users, and orders.",
    thumbnail: nazrinImg,
    video: null,
    liveUrl: "https://nazrin-essence.netlify.app/",
    sourceUrl: null,
    confidential: false,
    visibilityNote: "Source code is not public.",
  },
  {
    id: 2,
    order: 2,
    title: "Party Room",
    subtitle: "Watch-together web app",
    role: "Full-stack · Real-time social",
    type: "personal",
    nature: "Personal project",
    isLive: true,
    year: "2025 – Present",
    team: "Solo",
    description:
      "A web application similar to the Rave app that creates a virtual party experience, featuring YouTube integration for synchronized music and video sharing in real time.",
    techs: ["React", "Vite", "Firebase", "Socket.IO", "WebSockets", "YouTube IFrame API"],
    contribution: [
      "Designed and built the app end to end as a solo project.",
      "Host-controlled playback synchronised to all participants over Socket.IO.",
    ],
    features: [
      "Synchronized video playback",
      "Host-controlled play and pause",
      "Room creation and invitations",
      "Friend request system",
    ],
    howItWorks:
      "A host creates a room and shares an invite. Playback actions from the host are sent to the server using Socket.IO and broadcast to all participants, keeping video playback in sync for everyone.",
    thumbnail: partyRoomImg,
    video: null,
    liveUrl: "https://partyroom.netlify.app/",
    sourceUrl: null,
    confidential: false,
    visibilityNote: "Source code is not public.",
  },
  {
    id: 10,
    order: 3,
    title: "Workspace Management Platform",
    subtitle: "Multi-workspace SaaS",
    role: "Backend · Auth · RBAC",
    type: "office",
    nature: "Office project",
    isLive: false,
    year: "Nov 2025 – Present",
    team: null,
    description:
      "A workspace management platform with multi-workspace membership, secure invite onboarding, and role-based access control.",
    techs: ["FastAPI", "Python", "PostgreSQL", "React", "Supertokens"],
    contribution: [
      "Developed the platform with FastAPI + PostgreSQL and a React frontend.",
      "Implemented Supertokens authentication, multi-workspace membership, and secure invite onboarding.",
      "Built role-based access control (Super Admin, Admin, Marketer, Reviewer) and workspace user management.",
      "Integrated additional APIs (Submissions & Policies) into the existing architecture.",
    ],
    features: [],
    howItWorks: null,
    thumbnail: null,
    video: null,
    liveUrl: null,
    sourceUrl: null,
    confidential: true,
    visibilityNote:
      "Internal company product. Source code, screenshots, and data are confidential — only my responsibilities are described here.",
  },
  {
    id: 1,
    order: 4,
    title: "Biggboss Interactive Touchscreen System",
    subtitle: "Bigg Boss Season 19 — App Room",
    role: "Unity · Full-stack · TV production",
    type: "office",
    nature: "Office / Production project",
    isLive: false,
    year: "2025",
    team: "Team of 2",
    description:
      "A real-time interactive touchscreen system where an admin can remotely assign and control media-based tasks. The Unity touchscreen app displays the content and sends live user interaction data.",
    techs: [
      "Unity",
      "C#",
      "React",
      "Node.js",
      "Express.js",
      "MySQL",
      "Socket.IO",
      "REST APIs",
      "Multer",
    ],
    contribution: [
      "Led full-stack development integrating Unity, React, Node.js/Express.js, MySQL, and Socket.IO.",
      "Built the web admin dashboard for apps, tasks, users, media uploads, and real-time Unity session control.",
      "Created the Unity touchscreen app and its multi-scene flow management.",
      "Implemented real-time bidirectional communication between Unity, dashboard, and backend.",
    ],
    features: [
      "Real-time touchscreen interaction",
      "Backend-driven option flow",
      "Multi-layer decision system",
      "Media playback (video, image, audio)",
    ],
    howItWorks:
      "When a user interacts with the touchscreen, Unity sends a real-time request to the backend via Socket.IO. The backend responds with options; based on the selections the system progresses through multiple layers and finally plays media such as video, image, or audio.",
    thumbnail: biggbossImg,
    video: biggbossVideo,
    liveUrl: null,
    sourceUrl: null,
    confidential: true,
    visibilityNote:
      "Production system built for a TV show. Source code is not public; a recorded demo is shown instead.",
  },
  {
    id: 11,
    order: 5,
    title: "Tactile Maintenance",
    subtitle: "Interactive 3D workshop — chiller and boiler",
    role: "Unity · React · AI",
    type: "office",
    nature: "Office / production project",
    isLive: true,
    year: null,
    team: null,
    description:
      "A browser-based 3D maintenance workshop with chiller and boiler machines, exploded and X-ray views, named components and their uses, Unity animations, and a React AI chatbot that answers from PDF-extracted manuals via the OpenAI API.",
    techs: ["Unity", "C#", "WebGL", "React", "OpenAI API"],
    contribution: [
      "Built the interactive 3D workshop with two machines — chiller and boiler.",
      "Added exploded and X-ray views, component names, and what each part is used for.",
      "Implemented Unity animations for machine views and procedures.",
      "Added a React AI chatbot (Skillbot) using the OpenAI API, grounded in PDF-extracted documentation.",
    ],
    features: [
      "Chiller and boiler machine tools",
      "Exploded view",
      "X-ray view",
      "Component names and uses",
      "Guided maintenance procedures",
      "Unity animations",
      "React AI chatbot (OpenAI API, PDF-extracted knowledge)",
      "Voice input for questions",
    ],
    howItWorks:
      "The workshop loads a Unity WebGL model of the selected machine (chiller or boiler). Visitors can switch exploded and X-ray views, inspect named parts, and follow on-screen procedures. Skillbot is a React chat panel that sends questions to the OpenAI API with context extracted from PDF manuals, so answers stay tied to the machine documentation.",
    thumbnail: skill3dImg,
    video: null,
    liveUrl: "https://skill3d.netlify.app/",
    sourceUrl: null,
    confidential: false,
    visibilityNote: "Public WebGL build is linked; source code is not public.",
  },
  {
    id: 9,
    order: 6,
    title: "3D Retail Training Simulation",
    subtitle: "Unity WebGL training experience",
    role: "Unity · WebGL · Training",
    type: "office",
    nature: "Office project",
    isLive: true,
    year: "Dec 2024 – May 2025",
    team: null,
    description:
      "An interactive 3D retail training simulation built in Unity and deployed via WebGL for browser-based access.",
    techs: ["Unity", "C#", "WebGL"],
    contribution: [
      "Led end-to-end development of the simulation in Unity and deployed it via WebGL.",
      "Implemented click-to-teleport navigation, drag-to-rotate camera with vertical clamping, and zone-based camera transitions.",
      "Developed MCQ learning modules with audio/visual feedback, timed progression, and gated completion logic.",
      "Integrated animation transitions for camera movement, door interactions, and zone-triggered events.",
    ],
    features: [
      "Click-to-teleport navigation",
      "Zone-based camera transitions",
      "MCQ learning modules with feedback",
      "Gated completion across training zones",
    ],
    howItWorks: null,
    thumbnail: null,
    video: null,
    liveUrl: "https://pepsi-store.netlify.app/",
    sourceUrl: null,
    confidential: true,
    visibilityNote: "Company project — the public WebGL build is linked; source code is not public.",
    hideIn3D: true,
  },
  {
    id: 3,
    order: 7,
    title: "Learning with AR",
    subtitle: "Augmented-reality education app",
    role: "AR · Education",
    type: "personal",
    nature: "Academic — B.Tech final year project",
    isLive: false,
    year: "2024",
    team: "Team of 3 (team lead)",
    description:
      "Learning with AR enhances education by providing immersive, interactive experiences that make complex concepts easier to understand.",
    techs: ["Unity", "C#", "Vuforia", "AR Foundation"],
    contribution: [
      "Led a three-person team.",
      "Marker-based AR flow: Vuforia recognises markers and Unity renders the associated 3D models.",
    ],
    features: ["Augmented Reality learning", "Interactive 3D models", "Marker-based AR"],
    howItWorks:
      "The application uses Vuforia to recognize predefined markers through the camera. Once a marker is detected, Unity renders the associated 3D model, letting users visualize and interact with educational content in real time.",
    thumbnail: arImg,
    video: learningWithArVideo,
    liveUrl: null,
    sourceUrl: null,
    confidential: false,
    visibilityNote: null,
  },
  {
    id: 6,
    order: 8,
    title: "Healthease",
    subtitle: "Healthcare booking app",
    role: "Android · Healthcare",
    type: "personal",
    nature: "Academic — B.Tech mini project",
    isLive: false,
    year: "2023",
    team: "Solo",
    description:
      "An Android app that simplifies booking lab tests and medical appointments, offering easy access to healthcare services.",
    techs: ["Android", "Java", "SQLite"],
    contribution: ["Built the app individually."],
    features: ["Appointment booking", "Lab test scheduling", "Local data storage"],
    howItWorks:
      "Users enter their details and select healthcare services within the app. Data is stored locally using SQLite, allowing efficient data management and offline access.",
    thumbnail: healtheaseImg,
    video: healtheaseVideo,
    liveUrl: null,
    sourceUrl: "https://github.com/Isyedsrk/Healthcare",
    confidential: false,
    visibilityNote: null,
  },
  {
    id: 5,
    order: 9,
    title: "Fruit-Slicer",
    subtitle: "2D Unity game",
    role: "2D game",
    type: "personal",
    nature: "Self-learning / practice project",
    isLive: false,
    year: "2021",
    team: "Solo",
    description:
      "An exciting 2D game where players slice flying fruits with swift swipes, aiming for high scores in a fast-paced challenge.",
    techs: ["Unity", "C#"],
    contribution: ["Built individually to practise core game mechanics."],
    features: ["Slicing mechanics", "Score tracking system", "2D physics"],
    howItWorks:
      "The game detects interactions with game objects and applies slicing logic using Unity's 2D physics. When a slice is detected the object splits, effects are triggered, and the score is updated.",
    thumbnail: fruitSlicerImg,
    video: fruitSlicerVideo,
    liveUrl: null,
    // github.com/Isyedsrk/Fruit-Slicer returns 404 publicly; restore once the repo is public.
    sourceUrl: null,
    confidential: false,
    visibilityNote: null,
  },
  {
    id: 7,
    order: 10,
    title: "DAR",
    subtitle: "Detect & Recognize system",
    role: "Android · Computer vision",
    type: "personal",
    nature: "Academic — Diploma final year project",
    isLive: false,
    year: "2021",
    team: "Team of 6",
    description:
      "A detection and recognition system app that identifies and detects text, objects, and faces in real time.",
    techs: ["Android", "Python", "OpenCV", "ML Kit", "Computer Vision"],
    contribution: ["Team member in a six-person diploma final year project."],
    features: ["Text detection from images", "Object detection", "Face detection", "Image processing"],
    howItWorks:
      "The system takes an image as input and preprocesses it using OpenCV. Machine-learning-based computer vision techniques then detect text, objects, and faces, and the results are displayed to the user.",
    thumbnail: darImg,
    video: null,
    liveUrl: null,
    sourceUrl: "https://github.com/Isyedsrk/DAR-Detect-Recognize-",
    confidential: false,
    visibilityNote: null,
  },
  {
    id: 4,
    order: 11,
    title: "Obliviate",
    subtitle: "3D runner game",
    role: "Game · 3D runner",
    type: "personal",
    nature: "Academic — Diploma 2nd year project",
    isLive: false,
    year: "2019",
    team: "Team of 4",
    description:
      "A fast-paced 3D game where players control a ball moving forward, dodging obstacles in a run.",
    techs: ["Unity", "C#"],
    contribution: ["Team member in a four-person diploma project."],
    features: ["3D gameplay", "Level-based challenges", "Player movement and collision handling"],
    howItWorks:
      "Game logic is implemented in C# scripts. Unity handles rendering and physics, while scripts manage player movement, collisions, scoring, and level progression.",
    thumbnail: obliviateImg,
    video: obliviateVideo,
    liveUrl: null,
    // github.com/Isyedsrk/OBLIVIATE returns 404 publicly; restore once the repo is public.
    sourceUrl: null,
    confidential: false,
    visibilityNote: null,
  },
].sort((a, b) => a.order - b.order);

export const getProject = (id) => projects.find((p) => p.id === Number(id)) ?? null;

/** Filters are independent: `type` and `status` can be combined (e.g. Office + Live). */
export const PROJECT_FILTERS = [
  { id: "all", label: "All" },
  { id: "personal", label: "Personal", group: "type" },
  { id: "office", label: "Office", group: "type" },
  { id: "live", label: "Live", group: "status" },
  { id: "nonlive", label: "Non-Live", group: "status" },
];

export const EMPTY_PROJECT_FILTER = { type: null, status: null, query: "" };

export function applyProjectFilterChip(filter, chipId) {
  if (chipId === "all") return { ...filter, type: null, status: null };
  const chip = PROJECT_FILTERS.find((f) => f.id === chipId);
  if (!chip) return filter;
  const current = filter[chip.group];
  return { ...filter, [chip.group]: current === chipId ? null : chipId };
}

export function isFilterChipActive(filter, chipId) {
  if (chipId === "all") return !filter.type && !filter.status;
  const chip = PROJECT_FILTERS.find((f) => f.id === chipId);
  return Boolean(chip && filter[chip.group] === chipId);
}

export function projectMatchesFilter(project, filter) {
  if (filter.type && project.type !== filter.type) return false;
  if (filter.status === "live" && !project.isLive) return false;
  if (filter.status === "nonlive" && project.isLive) return false;
  const q = filter.query?.trim().toLowerCase();
  if (q) {
    const hay = [project.title, project.subtitle, project.description, ...project.techs]
      .join(" ")
      .toLowerCase();
    if (!hay.includes(q)) return false;
  }
  return true;
}

export const filterProjects = (filter) => projects.filter((p) => projectMatchesFilter(p, filter));

/**
 * Skills — usage is limited to project records and stated office work.
 * `evidence` is a capability label, not a score.
 */
export const SKILL_EVIDENCE = {
  project: "Project Experience",
  practice: "Hands-on Practice",
  working: "Working Knowledge",
  exploring: "Currently Exploring",
};

export const skillCategories = [
  {
    id: "frontend",
    title: "Frontend",
    blurb: "Responsive, component-driven interfaces.",
    items: [
      { name: "React", evidence: "project", usage: "Frontends for Nazrin Essence, Party Room, the Bigg Boss admin dashboard, the workspace platform, and the Tactile Maintenance AI chat.", projectIds: [8, 2, 1, 10, 11] },
      { name: "Tailwind CSS", evidence: "project", usage: "Styling for the Nazrin Essence storefront and admin dashboard.", projectIds: [8] },
      { name: "Bootstrap", evidence: "project", usage: "Layout and components for this portfolio’s 2D pages.", projectIds: [] },
      { name: "HTML & CSS", evidence: "project", usage: "Foundation of every web project here.", projectIds: [] },
      { name: "jQuery", evidence: "working", usage: "Working knowledge of DOM scripting for interactive web pages.", projectIds: [] },
      { name: "Vite", evidence: "project", usage: "Build tooling for Nazrin Essence, Party Room, and this portfolio.", projectIds: [8, 2] },
    ],
  },
  {
    id: "languages",
    title: "Languages",
    blurb: "Languages I use across stacks.",
    items: [
      { name: "JavaScript", evidence: "project", usage: "React frontends and Node.js/Express backends.", projectIds: [8, 2, 1, 11] },
      { name: "Python", evidence: "project", usage: "FastAPI backend for the workspace platform and the DAR computer-vision project.", projectIds: [10, 7] },
      { name: "C# (Unity)", evidence: "project", usage: "Unity gameplay, AR, and simulation scripting.", projectIds: [1, 9, 11, 3, 5, 4] },
      { name: "Java", evidence: "project", usage: "Native Android app development for Healthease.", projectIds: [6] },
    ],
  },
  {
    id: "backend",
    title: "Backend",
    blurb: "APIs, auth, and real-time systems.",
    items: [
      { name: "Node.js", evidence: "project", usage: "APIs for Nazrin Essence and the Bigg Boss touchscreen system.", projectIds: [8, 1] },
      { name: "Express.js", evidence: "project", usage: "REST APIs with secure CRUD and Multer media processing.", projectIds: [8, 1] },
      { name: "FastAPI", evidence: "project", usage: "Workspace management platform backend with auth and RBAC.", projectIds: [10] },
      { name: "Socket.IO", evidence: "project", usage: "Real-time sync between Unity, dashboards, and clients.", projectIds: [1, 2, 8] },
      { name: "Authentication", evidence: "project", usage: "JWT auth in Nazrin Essence; Supertokens with RBAC on the workspace platform.", projectIds: [8, 10] },
      { name: "REST APIs", evidence: "project", usage: "Backend APIs across the full-stack projects.", projectIds: [8, 1, 10] },
    ],
  },
  {
    id: "data",
    title: "Databases & BaaS",
    blurb: "Relational data and cloud backends.",
    items: [
      { name: "PostgreSQL", evidence: "project", usage: "Primary database for Nazrin Essence and the workspace platform.", projectIds: [8, 10] },
      { name: "MySQL", evidence: "project", usage: "Relational data for the Bigg Boss touchscreen system.", projectIds: [1] },
      { name: "SQLite", evidence: "project", usage: "Local storage in Healthease.", projectIds: [6] },
      { name: "MongoDB", evidence: "project", usage: "Used in office project development to store and query application data.", projectIds: [] },
      { name: "Firebase", evidence: "project", usage: "Realtime DB / Firestore in Party Room.", projectIds: [2] },
      { name: "Supabase", evidence: "working", usage: "Working knowledge of hosted Postgres, auth, and file storage.", projectIds: [] },
    ],
  },
  {
    id: "3d",
    title: "3D & Simulation",
    blurb: "Engines, AR, and 3D on the web.",
    items: [
      { name: "Unity 3D", evidence: "project", usage: "Bigg Boss touchscreen app, Tactile Maintenance workshop, retail training simulation, AR learning, and games.", projectIds: [1, 11, 9, 3, 5, 4] },
      { name: "WebGL", evidence: "project", usage: "Browser deployment of the Tactile Maintenance workshop and the Unity retail training simulation.", projectIds: [11, 9] },
      { name: "Three.js", evidence: "project", usage: "3D on the web — including this SYDEV station.", projectIds: [] },
      { name: "Vuforia", evidence: "project", usage: "Marker-based tracking in Learning with AR.", projectIds: [3] },
      { name: "WebAR (8th Wall, MindAR)", evidence: "working", usage: "Working knowledge of browser-based AR toolkits.", projectIds: [] },
    ],
  },
  {
    id: "ai",
    title: "AI & Machine Learning",
    blurb: "Computer vision and AI APIs.",
    items: [
      { name: "OpenCV", evidence: "project", usage: "Image preprocessing and detection in DAR.", projectIds: [7] },
      { name: "Tesseract OCR", evidence: "project", usage: "Used in an office project to extract text from images.", projectIds: [] },
      { name: "OpenAI APIs", evidence: "project", usage: "Skillbot in the Tactile Maintenance workshop calls the OpenAI API with PDF-extracted machine documentation.", projectIds: [11] },
    ],
  },
  {
    id: "tools",
    title: "Tools & Infrastructure",
    blurb: "Version control, testing, and delivery.",
    items: [
      { name: "Git & GitHub", evidence: "project", usage: "Version control across personal and office projects.", projectIds: [] },
      { name: "Docker", evidence: "project", usage: "Used to containerize services for the workspace platform and the 3D retail training project.", projectIds: [10, 9] },
      { name: "Postman", evidence: "practice", usage: "Used to test REST APIs while building backend services.", projectIds: [] },
      { name: "Cursor IDE / VS Code", evidence: "practice", usage: "Daily development environment.", projectIds: [] },
    ],
  },
];

export function skillRelatedNote(item) {
  const related = (item.projectIds ?? []).map(getProject).filter(Boolean);
  const office = related.filter((p) => p.type === "office");
  const personal = related.filter((p) => p.type !== "office");
  const parts = [];
  if (office.length) parts.push(`Office: ${office.map((p) => p.title).join(", ")}`);
  if (personal.length) parts.push(`Personal: ${personal.map((p) => p.title).join(", ")}`);
  return parts.join(" · ");
}
