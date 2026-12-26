export type ProjectCoverKind = "fonetrace" | "localbiz" | "locally" | "ghostwire"

export type Project = {
  slug: string
  name: string
  tag: string
  year: string
  headline: string
  cover: ProjectCoverKind
  dot: string
  summary: string
  chips: string[]
}

export const projects: Project[] = [
  {
    slug: "fonetrace",
    name: "FoneTrace",
    tag: "Website",
    year: "2026",
    headline: "Don’t trust the message. Verify it first.",
    cover: "fonetrace",
    dot: "#3B9FDC",
    summary:
      "A scam-message verification platform that checks links, numbers and screenshots in seconds and explains the risk in plain language.",
    chips: ["Next.js", "AI Verification", "Product Design"],
  },
  {
    slug: "localbiz-ai",
    name: "LocalBiz AI",
    tag: "Website",
    year: "2025",
    headline: "Small business. Big possibilities.",
    cover: "localbiz",
    dot: "#F0893B",
    summary:
      "An AI growth assistant that gives local shops a storefront, content and customer replies from one simple dashboard.",
    chips: ["AI SaaS", "Dashboard", "Automation"],
  },
  {
    slug: "locally-ai",
    name: "Locally AI",
    tag: "App",
    year: "2026",
    headline: "Private AI that runs on your device.",
    cover: "locally",
    dot: "#F3A7B4",
    summary:
      "An offline-first AI assistant for notes, chat and quick questions — private by default, with no cloud required.",
    chips: ["On-device AI", "LLM", "App Design"],
  },
  {
    slug: "ghostwire-ai",
    name: "GHOSTWIRE AI",
    tag: "Website",
    year: "2025",
    headline: "Security that thinks like an attacker.",
    cover: "ghostwire",
    dot: "#FD4701",
    summary:
      "An AI security workspace that maps exposure, explains findings and turns alerts into a clear, prioritized fix list.",
    chips: ["Security", "Threat Detection", "AI"],
  },
]

export type ProcessStep = {
  name: string
  text: string
  subs: string
  icon: string
  colour1: string
  colour2: string
  colour3: string
}

export const processSteps: ProcessStep[] = [
  {
    name: "Market Research",
    text: "Understanding user needs, analyzing market trends, and identifying real-world problems to discover opportunities for meaningful digital solutions.",
    subs: "User Research\nCompetitor Analysis\nProblem Discovery",
    icon: "Search",
    colour1: "#F3D24A",
    colour2: "#2F7A52",
    colour3: "#E2603A",
  },
  {
    name: "Prototyping",
    text: "Turning initial ideas into interactive prototypes and structured designs to visualize user journeys and validate the product experience.",
    subs: "Wireframing\nUI/UX\nIdea Validation",
    icon: "Box",
    colour1: "#F2C14E",
    colour2: "#E2603A",
    colour3: "#F3A7B4",
  },
  {
    name: "Quality Assurance",
    text: "Ensuring application reliability by testing features, identifying bugs, reviewing functionality and refining the user experience.",
    subs: "Testing\nBug Fixing\nCode Review",
    icon: "Browser",
    colour1: "#2F7A52",
    colour2: "#E9A33D",
    colour3: "#3B9FDC",
  },
  {
    name: "Performance Optimization",
    text: "Improving application speed, responsiveness and efficiency through code optimization, resource management and continuous performance analysis.",
    subs: "Speed\nEfficiency\nOptimization",
    icon: "Phone",
    colour1: "#6B1F2A",
    colour2: "#F0893B",
    colour3: "#F3A7B4",
  },
  {
    name: "Deployment",
    text: "Taking applications from development to production by configuring hosting, managing releases and ensuring a smooth launch experience.",
    subs: "Hosting\nLaunch\nMaintenance",
    icon: "Flag",
    colour1: "#5B2A86",
    colour2: "#F06BA3",
    colour3: "#F3D24A",
  },
]

export type Skill = {
  n: string
  title: string
  text: string
  tags: string[]
}

export const skills: Skill[] = [
  {
    n: "01",
    title: "Analytical Thinking",
    text: "Understanding information, identifying patterns, and making thoughtful, data-driven decisions.",
    tags: ["Research", "Observation", "Decision Making"],
  },
  {
    n: "02",
    title: "Problem-Solving",
    text: "Breaking down complex challenges and finding practical, effective solutions through logical thinking.",
    tags: ["Critical Thinking", "Logical Reasoning", "Solutions"],
  },
  {
    n: "03",
    title: "Technical Skills",
    text: "Building a strong technical foundation through programming, tools, and emerging technologies.",
    tags: ["Technology", "Innovation", "Digital Skills"],
  },
  {
    n: "04",
    title: "Communication",
    text: "Expressing ideas clearly, sharing knowledge, and collaborating effectively with others.",
    tags: ["Collaboration", "Clarity", "Documentation"],
  },
  {
    n: "05",
    title: "Continuous Learning",
    text: "Staying curious, unlearning old habits, and keeping up with the tools and ideas that move the work forward.",
    tags: ["Curiosity", "Adaptability", "Growth"],
  },
]

export type Credential = {
  issuer: string
  title: string
  badge: string
  arc: string
  kind: "gcloud" | "azure" | "nvidia"
  tone: string
  text: string
  tags: string[]
  level: string
}

export const credentials: Credential[] = [
  {
    issuer: "Google Cloud",
    title: "Associate Cloud Engineer",
    badge: "Cloud Engineer",
    arc: "GOOGLE CLOUD CERTIFIED ASSOCIATE",
    kind: "gcloud",
    tone: "#1A73E8",
    text: "Demonstrating foundational expertise in deploying, managing and maintaining applications and infrastructure on Google Cloud.",
    tags: ["Cloud Computing", "Google Cloud", "Infrastructure"],
    level: "Associate",
  },
  {
    issuer: "Google Cloud",
    title: "Digital Leader",
    badge: "Digital Leader",
    arc: "GOOGLE CLOUD CERTIFIED DIGITAL LEADER",
    kind: "gcloud",
    tone: "#34A853",
    text: "Understanding how Google Cloud products and services create value, drive transformation and improve the way teams work.",
    tags: ["Cloud Foundations", "Transformation", "Google Cloud"],
    level: "Leader",
  },
  {
    issuer: "Microsoft Azure",
    title: "Azure Fundamentals · AZ-900",
    badge: "Azure Fundamentals",
    arc: "MICROSOFT CERTIFIED AZURE FUNDAMENTALS",
    kind: "azure",
    tone: "#0078D4",
    text: "Understanding cloud concepts, core Azure architecture and services, and the basics of governance, security and pricing.",
    tags: ["Cloud Concepts", "Azure", "Security"],
    level: "Fundamentals",
  },
  {
    issuer: "NVIDIA",
    title: "AI Infrastructure & Operations",
    badge: "AI Associate",
    arc: "NVIDIA CERTIFIED ASSOCIATE",
    kind: "nvidia",
    tone: "#76B900",
    text: "Demonstrating an understanding of accelerated computing, AI workloads, data centre operations and cluster fundamentals.",
    tags: ["AI Infrastructure", "Accelerated Computing", "Operations"],
    level: "Associate",
  },
]

export type Profile = {
  id: string
  name: string
  desc: string
  bestFor: string[]
  whatsInIt: string[]
  cta: string
  href: string
  icon: "Pen" | "Box" | "Browser" | "Phone" | "Flag" | "None"
  colour1: string
  colour2: string
  colour3: string
}

export const profiles: Profile[] = [
  {
    id: "github",
    name: "GitHub",
    desc: "A space where I turn ideas into code and continuously build my technical skills. Explore my projects and development.",
    bestFor: ["Code", "Build", "Learn", "Repeat"],
    whatsInIt: ["Projects", "Documentation", "Contributions", "Repositories", "Open-source"],
    cta: "Explore GitHub",
    href: "https://github.com/",
    icon: "Box",
    colour1: "#F0893B",
    colour2: "#E2603A",
    colour3: "#3B9FDC",
  },
  {
    id: "linkedin",
    name: "LinkedIn",
    desc: "A space where I share my professional journey, achievements, and experiences. Let’s connect, exchange ideas, and create opportunities together!",
    bestFor: ["Connect", "Insights", "Opportunities", "Community"],
    whatsInIt: ["Networking", "Experience", "Achievements", "Collaborations", "Leadership", "Recognition"],
    cta: "Let’s Connect",
    href: "https://www.linkedin.com/",
    icon: "Flag",
    colour1: "#3B9FDC",
    colour2: "#2F6FD6",
    colour3: "#F0893B",
  },
  {
    id: "hackerrank",
    name: "HackerRank",
    desc: "Sharpening my programming skills, tackling challenges, and pushing my problem-solving abilities one solution at a time.",
    bestFor: ["Problem-Solving", "Challenges", "Consistency", "Practice"],
    whatsInIt: ["Coding", "Challenges", "Logic", "Practice", "Progress"],
    cta: "Explore My Journey",
    href: "https://www.hackerrank.com/",
    icon: "Browser",
    colour1: "#2F7A52",
    colour2: "#F3D24A",
    colour3: "#E2603A",
  },
  {
    id: "leetcode",
    name: "LeetCode",
    desc: "Building strong problem-solving skills through data structures, algorithms, and consistent coding practice. Every problem is a step forward.",
    bestFor: ["Practice", "Debugging", "Precision", "Mastery", "Problem-Solving"],
    whatsInIt: ["DSA", "Algorithms", "Logic", "Challenges", "Progress"],
    cta: "Explore My Progress",
    href: "https://leetcode.com/",
    icon: "Pen",
    colour1: "#F3D24A",
    colour2: "#F0893B",
    colour3: "#E2603A",
  },
  {
    id: "google-skills",
    name: "Google Skills",
    desc: "Expanding my technical knowledge through Google’s learning paths, exploring cloud technologies, AI, data analytics, and emerging digital skills.",
    bestFor: ["Google Skills", "Cloud", "AI", "Analytics", "Productivity", "Digital Skills", "Certification", "Development"],
    whatsInIt: ["Learning Paths", "Skill Badges", "Hands-On Labs", "Practical Exercises", "Quizzes", "Certifications", "Progress Tracking"],
    cta: "Explore Skills",
    href: "https://skills.google/",
    icon: "None",
    colour1: "#8B8F1F",
    colour2: "#76B900",
    colour3: "#3B9FDC",
  },
]

export type Certificate = {
  org: string
  title: string
  holder: string
  line: string
  meta: string
  theme: "light" | "navy" | "dark"
  kind: "gcloud" | "azure" | "nvidia"
}

export const certificates: Certificate[] = [
  {
    org: "Google Cloud",
    title: "Associate Cloud Engineer",
    holder: "Shashank Dixit",
    line: "This acknowledges that",
    meta: "Issued 2026 · Valid through 2029",
    theme: "light",
    kind: "gcloud",
  },
  {
    org: "Microsoft Certified",
    title: "Azure Fundamentals",
    holder: "Shashank Dixit",
    line: "AZ-900 certification",
    meta: "Issued 2025",
    theme: "navy",
    kind: "azure",
  },
  {
    org: "NVIDIA",
    title: "Certified Associate: AI Infrastructure and Operations",
    holder: "Shashank Dixit",
    line: "This certifies that",
    meta: "Issued 2025",
    theme: "dark",
    kind: "nvidia",
  },
  {
    org: "Google Cloud",
    title: "Digital Leader",
    holder: "Shashank Dixit",
    line: "This acknowledges that",
    meta: "Issued 2025",
    theme: "light",
    kind: "gcloud",
  },
]

export const contact = {
  personalEmail: "hello@shashankdixit.dev",
  collegeEmail: "shashank.dixit@college.edu",
  phone: "+91 98765 43210",
  location: "India · Open to remote",
  education: "B.Tech, Computer Science",
  linkedin: "https://www.linkedin.com/",
  github: "https://github.com/",
}
