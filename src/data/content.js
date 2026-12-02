// Single source of truth for everything the portfolio renders.
// Keeping it here means a resume update is a one-file change.

export const profile = {
  name: "Amir Ali V",
  role: "Java Full Stack Developer",
  // What the hero decodes under the name.
  headline: "Java Software Developer",
  location: "Malappuram, Kerala, India",
  timezone: "Asia/Kolkata",
  email: "amiralivillan@gmail.com",
  phone: "+91 88918 04826",
  resumeUrl: "/Amir-Ali-V-Java-Full-Stack-Developer.pdf",
  summary:
    "Java Full Stack Developer skilled in designing and developing robust web applications using Java, Spring Boot and React. Comfortable integrating databases like MySQL and MongoDB, deploying on cloud platforms, and shipping with a focus on clean architecture and agile workflows.",
  summaryLong:
    "I build end-to-end products — from domain-driven Spring Boot microservices behind an API gateway, to React front-ends that feel fast and considered. I care about the seams: service boundaries, state that stays predictable, and interfaces that explain themselves without a manual.",
};

export const socials = {
  github: "https://github.com/aamiraliv",
  linkedin: "https://www.linkedin.com/in/amir-ali-v-9ab1912aa/",
  leetcode: "https://leetcode.com/u/aamirv/",
  mail: "mailto:amiralivillan@gmail.com",
};

export const stats = [
  { label: "Years writing code", value: 3, suffix: "+" },
  { label: "Microservices shipped", value: 11, suffix: "" },
  { label: "Projects built", value: 6, suffix: "+" },
  { label: "Technologies used", value: 25, suffix: "+" },
];

export const concepts = [
  "MVC Architecture",
  "Clean Architecture",
  "Domain-Driven Design",
  "REST API Design",
  "Agile Methodologies",
];

export const experience = [
  {
    role: "Java Full Stack Developer",
    company: "Lenok Solutions",
    period: "Sep 2025 — Present",
    current: true,
    location: "Kozhikode, Kerala",
    points: [
      "Building and maintaining production web applications end to end with Java, Spring Boot, Spring MVC and Struts on the server side.",
      "Developing React.js front-ends that consume the team's REST APIs.",
      "Working across relational and document data, writing SQL and modelling data in MongoDB.",
      "Packaging and running services with Docker for consistent local and deployed environments.",
    ],
  },
  {
    role: "Java Full Stack Intern",
    company: "Bridgeon Solutions",
    period: "2024 — 2025",
    current: false,
    location: "Kerala, India",
    points: [
      "Built full-stack web applications with Java, Spring Boot, React.js and MySQL, taking features from schema design through to deployed UI.",
      "Designed responsive front-end interfaces with HTML, CSS and JavaScript, focusing on usability and clean design principles.",
      "Integrated RESTful APIs between front-end and back-end components, improving data handling and error-state coverage.",
      "Used Git for version control throughout, keeping branches reviewable and history readable.",
      "Kept up with Java framework releases and best practices through ongoing courses and documentation.",
    ],
  },
];

export const education = [
  {
    degree: "Diploma in Computer Engineering",
    institution: "SSM Polytechnic College, Tirur",
    period: "Mar 2021 — May 2024",
    location: "Malappuram, Kerala",
    note: "3-year programme covering data structures, DBMS, networks and software engineering.",
  },
];

export const projects = [
  {
    id: "barcode",
    name: "Barcode",
    subtitle: "E-Commerce Store",
    year: "2025",
    blurb:
      "A modular e-commerce platform for electronics, built on a Spring Boot microservices backend with a React storefront.",
    highlights: [
      "Dynamic, responsive storefront in React.js and Tailwind CSS.",
      "Cart, sessions and product listings managed in Redux, routing with React Router.",
      "Microservices: Product (CRUD), Auth/User (JWT), Order (payments), API Gateway (routing & load balancing) and Eureka service registry.",
      "Secure inter-service REST communication with centralised logging and validation layers.",
      "Every service containerised with Docker and orchestrated locally through Docker Compose.",
      "System flows and service interactions documented as Figma wireframes and architecture diagrams.",
    ],
    tech: [
      "React.js",
      "Redux",
      "Tailwind CSS",
      "Spring Boot",
      "MySQL",
      "Docker",
      "Eureka",
      "JWT",
    ],
    links: [
      { label: "Client", url: "https://github.com/aamiraliv/Barcode" },
      { label: "Server", url: "https://github.com/aamiraliv/Barcode-REST-APIs" },
    ],
    accent: "from-[#7c3aed] via-[#4f46e5] to-[#0ea5e9]",
  },
  {
    id: "aiverr",
    name: "Aiverr",
    subtitle: "Freelance Marketplace Platform",
    year: "2025",
    blurb:
      "A full-stack freelance services marketplace inspired by Fiverr — domain-driven microservices with an event-driven core.",
    highlights: [
      "Role-based access control with JWT, giving freelancers and buyers tailored UI experiences.",
      "Domain-driven services — Auth, Gig, Order, API Gateway and service registry — talking over Feign Clients, with Kafka for asynchronous events.",
      "ModelMapper for DTO↔entity conversion and JPA persistence against MySQL.",
      "Responsive front-end with Tailwind CSS and shadcn/ui: gig creation, order management, profiles and media uploads.",
      "Freelancers create and manage gigs and advance order statuses; buyers purchase, track orders and reach freelancers over email.",
      "Secure cookie-based JWT handling across the whole gig-creation and order-processing flow.",
    ],
    tech: [
      "React.js",
      "shadcn/ui",
      "Spring Boot",
      "Kafka",
      "Feign Client",
      "MySQL",
      "JPA",
      "JWT",
    ],
    links: [
      { label: "GitHub", url: "https://github.com/aamiraliv/Fiverr-Clone" },
    ],
    accent: "from-[#f472b6] via-[#a855f7] to-[#6366f1]",
  },
  {
    id: "urbanstream",
    name: "UrbanStream",
    subtitle: "Smart City Traffic Management",
    year: "2025",
    blurb:
      "A real-time traffic management system that predicts congestion and suggests routes, built on streaming data and AI over a six-week sprint.",
    highlights: [
      "Event-streaming backbone on Apache Kafka, moving live traffic readings between services as they arrive.",
      "Congestion forecasting with an ARIMA time-series model, surfaced as route suggestions in the UI.",
      "Spring AI wired into the Java services for natural-language querying of traffic conditions.",
      "Spring Boot microservices behind a service registry, containerised with Docker for repeatable local runs.",
      "React.js dashboard visualising live and predicted traffic state across the city grid.",
      "Driven by mock data generators so the whole system can be demoed without live sensor feeds.",
    ],
    tech: [
      "Spring Boot",
      "Spring AI",
      "Apache Kafka",
      "React.js",
      "Docker",
      "ARIMA",
      "Eureka",
    ],
    links: [
      { label: "GitHub", url: "https://github.com/aamiraliv/UrbanStream" },
    ],
    accent: "from-[#22d3ee] via-[#3b82f6] to-[#8b5cf6]",
  },
  {
    id: "devops-pipeline",
    name: "Docker • K8s • CI/CD",
    subtitle: "Microservice Delivery Pipeline",
    year: "2025",
    blurb:
      "A Java microservice project built to prove out the delivery side: containers, orchestration and an automated pipeline end to end.",
    highlights: [
      "Multi-stage Dockerfiles producing lean runtime images for each Java service.",
      "Kubernetes deployment and service manifests covering replicas, probes and config.",
      "CI/CD pipeline that builds, tests and publishes images on every push.",
      "A reference setup for containerising and shipping the microservices in my other projects.",
    ],
    tech: ["Java", "Docker", "Kubernetes", "CI/CD", "GitHub Actions"],
    links: [
      { label: "GitHub", url: "https://github.com/aamiraliv/Docker-K8s-CI_CD" },
    ],
    accent: "from-[#34d399] via-[#14b8a6] to-[#0ea5e9]",
  },
];

export const navItems = [
  { label: "Home", id: "home" },
  { label: "About", id: "about" },
  { label: "Works", id: "works" },
  { label: "Experience", id: "experience" },
  { label: "Contact", id: "contact" },
];
