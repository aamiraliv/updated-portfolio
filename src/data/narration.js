// What the operator says when something tagged `data-say="key"` is clicked
// (lib/voice.js). Short, in character, and every fact comes from content.js.
import { profile, projects, experience, education } from "./content";

const now = experience.find((e) => e.current) ?? experience[0];

export const NARRATION = {
  "boot.start": "Boot sequence. Three locks. Stop each ring when its key reaches the top.",
  "boot.done": `Access granted. Welcome to the workspace of ${profile.name}.`,
  "boot.skip": `Override accepted. Welcome to the workspace of ${profile.name}.`,
  "nav.home": "Returning to the console.",
  "nav.about": "Loading profile.",
  "nav.stack": "Scanning the stack. Every ring is a set of tools in daily use.",
  "nav.works": "Opening selected works. Four builds, from e-commerce microservices to smart city traffic.",
  "nav.experience": "Reading the commit history. Newest first.",
  "nav.contact": "Opening a channel. Messages go straight to Amir.",
  "hero.operator": `This is the operator. ${profile.name}, ${profile.role.toLowerCase()}, based in ${profile.location.split(",")[0]}, Kerala. Currently at ${now.company}.`,
  "hero.work": "Routing you to the work.",
  "hero.contact": "Opening a channel.",
  about: `${profile.name} builds end to end. Spring Boot microservices behind a gateway, and React front ends that feel fast.`,
  stack: "Java and Spring on the server. React on the client. MySQL and MongoDB for data. Docker and Kubernetes to ship it.",
  ...Object.fromEntries(projects.map((p) => [`project.${p.id}`, `${p.name}. ${p.blurb}`])),
  ...Object.fromEntries(
    [...experience, ...education].map((e, k) => [
      `exp.${k}`,
      e.company
        ? `${e.role} at ${e.company}. ${e.period.replace("—", "to")}.`
        : `${e.degree}, ${e.institution}. ${e.period.replace("—", "to")}.`,
    ]),
  ),
  "contact.email": "Address copied. Transmission ready.",
  "sound.on": "Audio online.",
};
