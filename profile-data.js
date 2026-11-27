/* ============================================================
   sarkarhub — Default Portfolio Data
   You can edit everything visually inside the app ("Edit Profile"),
   then click "Download profile-data.js" to save your changes permanently!
   ============================================================ */

window.DEFAULT_PROFILE = {
  brand: {
    prefix: "sarkar",
    accent: "hub",
    pageTitle: "sarkarhub — Sanskar Sahu | AI/ML & CS Portfolio"
  },
  hero: {
    statusBadge: "Open to AI/ML Internships & Collaborations",
    fullName: "Sanskar Sahu",
    headlinePrefix: "CS Undergrad",
    roles: [
      "AI & Machine Learning Student",
      "Deep Learning Explorer",
      "Computer Vision Builder",
      "GenAI & LLM Enthusiast"
    ],
    subtitle: "Building intelligent systems at the intersection of Deep Learning, Computer Vision, and Generative AI. Turning complex data and research ideas into real-world applications.",
    resumeUrl: "assets/Sanskar_Sahu_Resume.pdf",
    stats: [
      { value: "10+", label: "ML & CS Projects" },
      { value: "8.8+", label: "CGPA" },
      { value: "5+", label: "Hackathons & Certs" }
    ]
  },
  about: {
    photoUrl: "",
    initials: "SS",
    floatTagTop: "PyTorch & GenAI",
    floatTagBottom: "CS (AI & ML)",
    lead: "I'm Sanskar Sahu, a Computer Science student specializing in Artificial Intelligence & Machine Learning.",
    bio1: "My journey in tech began with a fascination for how machines learn from patterns and make decisions. Today, I focus on training neural networks, exploring Large Language Models (LLMs), and crafting end-to-end AI products with clean software engineering practices.",
    bio2: "Outside of coursework and model training, I enjoy participating in hackathons, solving algorithmic challenges, and contributing to open-source AI tools.",
    details: [
      { label: "Degree", value: "B.Tech in CS (AI & ML)" },
      { label: "University", value: "Your University Name" },
      { label: "Graduation", value: "2027 (Expected)" },
      { label: "Location", value: "Your City, India" },
      { label: "Focus Areas", value: "Deep Learning, NLP & CV" },
      { label: "Languages", value: "English, Hindi" }
    ]
  },
  skills: [
    {
      title: "AI & Machine Learning",
      color: "cyan",
      description: "Model architecture, fine-tuning, computer vision, and RAG pipelines.",
      tags: ["PyTorch", "TensorFlow", "Scikit-Learn", "Hugging Face", "OpenCV", "LangChain"]
    },
    {
      title: "Languages & Core CS",
      color: "pink",
      description: "Strong foundation in DSA, OOP, and scientific computing.",
      tags: ["Python", "C++", "Java", "SQL", "JavaScript", "DSA"]
    },
    {
      title: "Data Science & Analytics",
      color: "violet",
      description: "Data wrangling, feature engineering, and visual storytelling.",
      tags: ["NumPy", "Pandas", "Matplotlib", "Seaborn", "Jupyter", "EDA"]
    },
    {
      title: "Deployment & Web Dev",
      color: "amber",
      description: "Turning ML notebooks into interactive APIs and full-stack apps.",
      tags: ["FastAPI", "Streamlit", "Flask", "HTML & CSS", "Git & GitHub", "Docker"]
    }
  ],
  projects: [
    {
      title: "CampusRAG — AI Study Assistant",
      category: "nlp",
      badge: "NLP / GenAI",
      description: "A Retrieval-Augmented Generation (RAG) chatbot that indexes lecture PDFs and textbooks using vector embeddings so students can query notes with instant citations.",
      tech: ["Python", "LangChain", "FAISS", "Streamlit"],
      githubUrl: "https://github.com/sarkarhub/project-1",
      demoUrl: "https://your-demo-link.com"
    },
    {
      title: "VisionGuard — Real-Time Sign Detector",
      category: "cv",
      badge: "Computer Vision",
      description: "Real-time hand gesture and sign language recognition pipeline built with MediaPipe landmarks and a custom PyTorch classifier running at 30+ FPS.",
      tech: ["PyTorch", "OpenCV", "MediaPipe", "FastAPI"],
      githubUrl: "https://github.com/sarkarhub/project-2",
      demoUrl: "https://your-demo-link.com"
    },
    {
      title: "MedScan CNN — Diagnostic Classifier",
      category: "dl",
      badge: "Deep Learning",
      description: "Transfer-learning medical image classifier using ResNet50 and Grad-CAM heatmaps to visualize model attention regions for explainable AI predictions.",
      tech: ["TensorFlow", "ResNet50", "Grad-CAM", "Flask"],
      githubUrl: "https://github.com/sarkarhub/project-3",
      demoUrl: "https://your-demo-link.com"
    },
    {
      title: "PulsePredict — Churn & Risk Engine",
      category: "dl",
      badge: "ML & Analytics",
      description: "End-to-end machine learning pipeline comparing XGBoost, LightGBM, and Random Forest models with SHAP explainability and an interactive prediction dashboard.",
      tech: ["Scikit-Learn", "XGBoost", "SHAP", "Pandas"],
      githubUrl: "https://github.com/sarkarhub/project-4",
      demoUrl: "https://your-demo-link.com"
    }
  ],
  journey: [
    {
      date: "2023 – 2027 (Expected)",
      title: "B.Tech in Computer Science (AI & ML)",
      org: "Your University / Institute Name",
      description: "Relevant Coursework: Machine Learning, Deep Learning, Data Structures & Algorithms, Linear Algebra, Probability & Statistics, Database Management Systems."
    },
    {
      date: "Summer 2026",
      title: "AI / ML Intern",
      org: "Company / Research Lab Name",
      description: "Built and evaluated predictive models, optimized data preprocessing pipelines, and collaborated with engineers to deploy REST inference endpoints."
    },
    {
      date: "2024 – Present",
      title: "Core Member — AI & Coding Club",
      org: "Campus Tech Society",
      description: "Mentored peers in Python & ML workshops, organized campus hackathons, and collaborated on student-led open-source AI projects."
    },
    {
      date: "2021 – 2023",
      title: "Higher Secondary Education (Class XII)",
      org: "Your School Name",
      description: "Stream: Physics, Chemistry & Mathematics (PCM) with Computer Science."
    }
  ],
  achievements: [
    {
      type: "Certification",
      title: "Machine Learning Specialization",
      issuer: "DeepLearning.AI & Stanford Online",
      link: "#"
    },
    {
      type: "Hackathon",
      title: "National AI Hackathon Finalist",
      issuer: "Top 10 out of 200+ teams",
      link: "#"
    },
    {
      type: "Competitive Coding",
      title: "300+ DSA Problems Solved",
      issuer: "LeetCode / HackerRank / CodeChef",
      link: "#"
    }
  ],
  publications: [
    {
      tag: "Technical Blog",
      title: "Understanding Attention & Transformers from Scratch",
      venue: "Medium / Dev.to • 6 min read",
      summary: "A beginner-friendly visual breakdown of self-attention, positional encoding, and multi-head mechanisms in PyTorch.",
      link: "#"
    },
    {
      tag: "Research Note",
      title: "Evaluating RAG Chunking Strategies on Academic PDFs",
      venue: "Campus AI Symposium • 2026",
      summary: "Empirical comparison of semantic chunking vs fixed-window splitting for technical retrieval accuracy.",
      link: "#"
    }
  ],
  testimonials: [
    {
      quote: "Sanskar quickly grasps complex ML concepts and turns prototypes into clean, working demos under tight hackathon deadlines.",
      author: "Mentor / Teammate Name",
      role: "Project Lead, Campus AI Club"
    },
    {
      quote: "Strong foundation in Python and data structures, with genuine curiosity for deep learning and practical engineering.",
      author: "Faculty / Supervisor Name",
      role: "Department of Computer Science"
    }
  ],
  sectionsVisible: {
    about: true,
    skills: true,
    projects: true,
    journey: true,
    achievements: true,
    publications: true,
    testimonials: true,
    contact: true
  },
  contact: {
    email: "sanskar.sahu@example.com",
    phone: "",
    location: "India",
    socials: [
      { name: "GitHub", handle: "@sarkarhub", url: "https://github.com/sarkarhub" },
      { name: "LinkedIn", handle: "in/sanskar-sahu", url: "https://linkedin.com/in/sarkarhub" },
      { name: "Kaggle", handle: "@sarkarhub", url: "https://kaggle.com/sarkarhub" },
      { name: "LeetCode", handle: "@sarkarhub", url: "https://leetcode.com/u/sarkarhub" },
      { name: "X / Twitter", handle: "@sarkarhub", url: "https://x.com/sarkarhub" },
      { name: "Instagram", handle: "@sarkarhub", url: "https://instagram.com/sarkarhub" }
    ]
  }
};
