import { IconCloud } from "../library/IconCloud";

// Simple Icons slugs. A few of the old ones (`java`, `css3`, `amazonaws`,
// `kafka`, `visualstudiocode`) were renamed or dropped upstream and were
// 404ing, leaving holes in the cloud — these are the current ones.
const slugs = [
  "openjdk",
  "spring",
  "springboot",
  "hibernate",
  "javascript",
  "typescript",
  "react",
  "redux",
  "reactrouter",
  "html5",
  "css",
  "tailwindcss",
  "bootstrap",
  "mysql",
  "mongodb",
  "docker",
  "kubernetes",
  "apachekafka",
  "git",
  "github",
  "githubactions",
  "postman",
  "swagger",
  "vercel",
  "render",
  "cloudinary",
  "stripe",
  "razorpay",
  "figma",
  "intellijidea",
  "vite",
  "python",
];

// Built once. Rebuilding this array on every render handed IconCloud a "new"
// list each time, which made it reload all 32 icons and restart its loop.
const images = slugs.map(
  (slug) => `https://cdn.simpleicons.org/${slug}/${slug}`
);

export function IconCloudDemo() {
  return (
    <div className="relative z-10 flex size-full items-center justify-center overflow-hidden">
      <IconCloud images={images} />
    </div>
  );
}
