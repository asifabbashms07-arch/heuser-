/**
 * ============================================================================
 * OS Data Registry — The Digital Operating System
 * Update HOMEWORK_7_CONFIG.url once your Homework 7 deployment URL is ready.
 * All personal and project entries stay strictly grounded without fabricated claims.
 * ============================================================================
 */

window.DIGITAL_OS_DATA = {
  identity: {
    systemName: "The Digital Operating System",
    eyebrow: "Heuser College · CS CRP",
    roleLine: "Computer Science Student & Digital Builder",
    portraitSrc: "./assets/images/profile-photo.jpg",
    portraitAlt: "Personal portrait in black t-shirt and olive cargo trousers",
    conceptExplanation:
      "The Digital Operating System reimagines a personal portfolio as a quiet, self-contained workspace rather than a linear scroll or brochure. Instead of a conventional top navigation bar, header, or footer, visitors explore through a central identity core and interactive application windows that open, layer, and focus like a bespoke desktop environment. This spatial navigation turns browsing into active discovery—letting projects, aspirations, and live utilities coexist in one cohesive studio."
  },

  homework7: {
    // Replace `url` with your live Homework 7 website URL (e.g. "../Homework_7/index.html" or "https://...")
    // and set `isPlaceholder: false` once connected.
    url: "#homework-7-url-placeholder",
    isPlaceholder: true,
    placeholderLabel: "[Placeholder URL — Replace with your Homework 7 link in js/data.js]",
    description:
      "Direct portal connecting this Digital Operating System back to my preceding Homework 7 website in the Heuser College CS CRP repository."
  },

  about: {
    lead: "Building software that feels calm, intentional, and genuinely personal.",
    paragraphs: [
      "I am a Computer Science student in the Heuser College CS CRP track, using code and interface design to turn everyday ideas into tangible digital tools.",
      "Rather than separating technical logic from visual craft, I enjoy exploring how Python utilities, browser-based interactive experiments, and thoughtful brand concepts can sit side by side inside one cohesive environment."
    ],
    specs: [
      { label: "Academic Context", value: "Heuser College · CS CRP" },
      { label: "Core Focus", value: "Python & Web Interfaces" },
      { label: "Design Philosophy", value: "Tactile, Unhurried, Honest" },
      { label: "Current Build", value: "Homework 8 · Digital OS" }
    ]
  },

  projects: [
    {
      id: "jarvis",
      name: "JARVIS AI",
      badge: "In Progress",
      badgeClass: "status-progress",
      summary:
        "A Python-based personal voice assistant designed around spoken command recognition, modular task routines, and lightweight desktop assistance.",
      honestyNote:
        "Honest status: Currently an active work-in-progress prototype. Core Python scripting and command routing are being developed incrementally rather than presented as a finished system.",
      tags: ["Python", "Voice Input", "Automation Prototype"]
    },
    {
      id: "driftwear",
      name: "Driftwear Apparel",
      badge: "Concept",
      badgeClass: "status-concept",
      summary:
        "A modern clothing-store concept exploring understated streetwear presentation, structured garment browsing, and cohesive editorial visual direction.",
      honestyNote:
        "Honest status: Early-stage brand and storefront concept focused on visual identity and user flow—not an active commercial store.",
      tags: ["Brand Concept", "E-Commerce UI", "Visual Direction"]
    },
    {
      id: "pattern-memory",
      name: "Pattern Memory Game",
      badge: "Prototype",
      badgeClass: "status-prototype",
      summary:
        "An interactive sequence-recall and pattern recognition game built to practice state management, timing feedback, and progressive difficulty loops.",
      honestyNote:
        "Honest status: Functional logic prototype under iterative polish. Try the interactive mini-sequence module below.",
      tags: ["JavaScript", "Game State", "Interactive Logic"],
      widget: "pattern-memory"
    },
    {
      id: "pomodoro",
      name: "Pomodoro Timer",
      badge: "Functional Build",
      badgeClass: "status-functional",
      summary:
        "A focused work-and-rest interval timer created to encourage steady deep-work sessions without noisy notifications or visual clutter.",
      honestyNote:
        "Honest status: Working utility build you can run live inside this window.",
      tags: ["HTML / CSS / JS", "Focus Utility", "Time Management"],
      widget: "pomodoro"
    }
  ],

  skills: [
    {
      category: "Programming",
      name: "Python Foundations",
      desc: "Scripting personal automation workflows and voice-driven command prototypes such as JARVIS AI."
    },
    {
      category: "Web Craft",
      name: "HTML, CSS & JavaScript",
      desc: "Structuring static, responsive, zero-dependency interfaces with custom layouts and interactive DOM state."
    },
    {
      category: "Design",
      name: "Interface & Concept Direction",
      desc: "Translating mood, typography, and spatial hierarchy into distinctive experiences like Driftwear Apparel and this OS."
    },
    {
      category: "Interests",
      name: "Voice Assistants & AI Tooling",
      desc: "Exploring how natural language and spoken interfaces can simplify everyday desktop tasks."
    },
    {
      category: "Interests",
      name: "Interactive Micro-Utilities",
      desc: "Building small, purposeful tools—like focus timers and memory exercises—that feel rewarding to use."
    },
    {
      category: "Interests",
      name: "Intentional Digital Environments",
      desc: "Studying alternatives to generic templates so software feels atmospheric, legible, and memorable."
    }
  ],

  aspirations: [
    {
      num: "01",
      title: "Deepen Software Engineering Craft",
      desc: "Continue strengthening core Computer Science fundamentals through CS CRP coursework, moving prototypes like JARVIS AI from early scripts into reliable modular software."
    },
    {
      num: "02",
      title: "Bridge Systems & Aesthetic Clarity",
      desc: "Pair clean backend logic with refined, human-centered frontends that respect attention and avoid visual noise."
    },
    {
      num: "03",
      title: "Ship Complete, Honest Iterations",
      desc: "Build the discipline of finishing, testing, and documenting real projects transparently—turning concepts into working web and desktop experiences."
    }
  ]
};
