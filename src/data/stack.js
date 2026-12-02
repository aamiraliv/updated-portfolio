// Data for the stack showcase (the Raycast-style card carousel).
//
// Every card picks one `visual` type, which decides what fills its lower half:
//   code      — a syntax-highlighted snippet
//   terminal  — shell commands and their output
//   requests  — an API request log (method · path · status)
//   metric    — a TinyPNG-style result box with a command bar under it
//   menu      — a big glowing logo with an Arc-style floating menu
//
// The first card in each category sits left of centre on load, so the second
// entry is the one that opens in the spotlight: put the flagship there.

const si = (slug, color) =>
  `https://cdn.simpleicons.org/${slug}${color ? `/${color}` : ""}`;
const dv = (path) => `https://cdn.jsdelivr.net/gh/devicons/devicon/icons/${path}`;

export const stackCategories = [
  { id: "languages", label: "Languages" },
  { id: "frameworks", label: "Frameworks" },
  { id: "data", label: "Databases" },
  { id: "infra", label: "DevOps" },
  { id: "tools", label: "Tools" },
  { id: "design", label: "Design" },
];

export const stack = {
  languages: [
    {
      name: "Java",
      icon: dv("java/java-original.svg"),
      color: "#F89820",
      url: "https://dev.java",
      description:
        "My main language. Backend services, domain logic and everything Spring.",
      visual: {
        type: "code",
        lang: "java",
        code: `@Service
public class OrderService {
  public Order place(Cart cart) {
    var order = Order.from(cart);
    events.publish(order);
    return repo.save(order);
  }
}`,
      },
    },
    {
      name: "JavaScript",
      icon: si("javascript"),
      color: "#F7DF1E",
      url: "https://developer.mozilla.org/en-US/docs/Web/JavaScript",
      description:
        "The glue of every front-end I ship — async data, state and the DOM.",
      visual: {
        type: "code",
        lang: "js",
        code: `const cart = await fetch("/api/cart")
  .then((r) => r.json());

const total = cart.items.reduce(
  (sum, i) => sum + i.price * i.qty,
  0
);`,
      },
    },
    {
      name: "TypeScript",
      icon: si("typescript"),
      color: "#3178C6",
      url: "https://www.typescriptlang.org",
      description:
        "Types on the front-end so the API contract is checked before it ships.",
      visual: {
        type: "code",
        lang: "ts",
        code: `type Gig = {
  id: string;
  title: string;
  price: number;
  status: "draft" | "live";
};

const live = (g: Gig[]) =>
  g.filter((x) => x.status === "live");`,
      },
    },
    {
      name: "Python",
      icon: si("python"),
      color: "#3776AB",
      url: "https://www.python.org",
      description:
        "Scripts, data wrangling and quick experiments before they become services.",
      visual: {
        type: "code",
        lang: "python",
        code: `def top_routes(trips, n=3):
    counts = {}
    for t in trips:
        key = (t.src, t.dst)
        counts[key] = counts.get(key, 0) + 1
    return sorted(counts, key=counts.get,
                  reverse=True)[:n]`,
      },
    },
    {
      name: "C",
      icon: dv("c/c-original.svg"),
      color: "#5C6BC0",
      url: "https://en.cppreference.com/w/c",
      description:
        "Where I learned how memory, pointers and the machine actually work.",
      visual: {
        type: "code",
        lang: "c",
        code: `#include <stdio.h>

int main(void) {
  int a = 0, b = 1;
  for (int i = 0; i < 10; i++) {
    printf("%d ", a);
    int t = a + b; a = b; b = t;
  }
  return 0;
}`,
      },
    },
    {
      name: "HTML",
      icon: si("html5"),
      color: "#E34F26",
      url: "https://developer.mozilla.org/en-US/docs/Web/HTML",
      description:
        "Semantic, accessible markup as the base layer of every interface.",
      visual: {
        type: "code",
        lang: "html",
        code: `<section id="works">
  <h2>Things I’ve built</h2>
  <article class="card">
    <h3>Barcode</h3>
    <p>E-commerce store</p>
    <a href="/barcode">View</a>
  </article>
</section>`,
      },
    },
    {
      name: "CSS",
      icon: si("css"),
      color: "#663399",
      url: "https://developer.mozilla.org/en-US/docs/Web/CSS",
      description:
        "Layout, motion and the frosted-glass look you are scrolling through.",
      visual: {
        type: "code",
        lang: "css",
        code: `.glass-panel {
  backdrop-filter: blur(22px)
    saturate(180%);
  background: rgb(255 255 255 / .06);
  border: 1px solid #ffffff1a;
  border-radius: 24px;
}`,
      },
    },
  ],

  frameworks: [
    {
      name: "React",
      icon: si("react"),
      color: "#61DAFB",
      url: "https://react.dev",
      description:
        "Component-driven front-ends for the storefronts and dashboards I build.",
      visual: {
        type: "code",
        lang: "jsx",
        code: `export function ProductCard({ p }) {
  const add = useCart((s) => s.add);
  return (
    <div className="card">
      <h3>{p.name}</h3>
      <button onClick={() => add(p)}>
        Add to cart
      </button>
    </div>
  );
}`,
      },
    },
    {
      name: "Spring Boot",
      icon: si("springboot"),
      color: "#6DB33F",
      url: "https://spring.io/projects/spring-boot",
      description:
        "Production-ready Java services — REST APIs, security and data in one place.",
      visual: {
        type: "code",
        lang: "java",
        code: `@RestController
@RequestMapping("/api/products")
class ProductController {
  @GetMapping("/{id}")
  Product get(@PathVariable Long id) {
    return service.findById(id);
  }
}`,
      },
    },
    {
      name: "Spring MVC",
      icon: si("spring"),
      color: "#6DB33F",
      url: "https://docs.spring.io/spring-framework/reference/web/webmvc.html",
      description:
        "Server-rendered controllers and views for classic request/response apps.",
      visual: {
        type: "code",
        lang: "java",
        code: `@Controller
public class GigController {
  @GetMapping("/gigs")
  String list(Model model) {
    model.addAttribute("gigs",
        service.findAll());
    return "gigs/list";
  }
}`,
      },
    },
    {
      name: "Struts",
      icon: si("apache"),
      color: "#D22128",
      url: "https://struts.apache.org",
      description:
        "Action-based Java web apps — maintaining and extending enterprise code.",
      visual: {
        type: "code",
        lang: "xml",
        code: `<struts>
  <package name="app"
           extends="struts-default">
    <action name="login"
      class="app.LoginAction">
      <result>/home.jsp</result>
    </action>
  </package>
</struts>`,
      },
    },
    {
      name: "Redux Toolkit",
      icon: si("redux"),
      color: "#764ABC",
      url: "https://redux-toolkit.js.org",
      description:
        "Predictable state for carts, sessions and anything shared across screens.",
      visual: {
        type: "code",
        lang: "js",
        code: `const cartSlice = createSlice({
  name: "cart",
  initialState: { items: [] },
  reducers: {
    added(state, { payload }) {
      state.items.push(payload);
    },
  },
});`,
      },
    },
    {
      name: "Tailwind CSS",
      icon: si("tailwindcss"),
      color: "#06B6D4",
      url: "https://tailwindcss.com",
      description:
        "Utility-first styling — how this whole portfolio is put together.",
      visual: {
        type: "code",
        lang: "jsx",
        code: `<button className="
  rounded-full px-5 py-2.5
  bg-white/10 backdrop-blur-xl
  border border-white/20
  hover:bg-white/20
  transition">
  View my work
</button>`,
      },
    },
    {
      name: "Bootstrap",
      icon: si("bootstrap"),
      color: "#7952B3",
      url: "https://getbootstrap.com",
      description:
        "A dependable grid and component kit for fast, responsive layouts.",
      visual: {
        type: "menu",
        title: "Components",
        items: ["Grid system", "Navbar", "Modal", "Cards"],
      },
    },
    {
      name: "shadcn/ui",
      icon: si("shadcnui", "white"),
      color: "#A1A1AA",
      url: "https://ui.shadcn.com",
      description:
        "Accessible, owned-in-repo components behind the Aiverr front-end.",
      visual: {
        type: "menu",
        title: "Components",
        items: ["Button", "Dialog", "Form", "Data Table"],
      },
    },
  ],

  data: [
    {
      name: "MongoDB",
      icon: si("mongodb"),
      color: "#47A248",
      url: "https://www.mongodb.com",
      description:
        "Document storage and aggregation pipelines for flexible, nested data.",
      visual: {
        type: "code",
        lang: "js",
        code: `db.orders.aggregate([
  { $match: { status: "DELIVERED" } },
  { $group: {
      _id: "$freelancerId",
      earned: { $sum: "$amount" }
  } },
  { $sort: { earned: -1 } }
]);`,
      },
    },
    {
      name: "MySQL",
      icon: si("mysql"),
      color: "#4479A1",
      url: "https://www.mysql.com",
      description:
        "The relational store behind my microservices — schemas, joins, indexes.",
      visual: {
        type: "code",
        lang: "sql",
        code: `SELECT p.name,
       SUM(oi.qty) AS sold
FROM order_items oi
JOIN products p
  ON p.id = oi.product_id
GROUP BY p.name
ORDER BY sold DESC
LIMIT 5;`,
      },
    },
    {
      name: "JPA / Hibernate",
      icon: si("hibernate", "white"),
      color: "#BCAE79",
      url: "https://hibernate.org",
      description:
        "Entity mapping and persistence so services speak objects, not rows.",
      visual: {
        type: "code",
        lang: "java",
        code: `@Entity
@Table(name = "orders")
public class Order {
  @Id @GeneratedValue
  private Long id;

  @OneToMany(mappedBy = "order",
      cascade = CascadeType.ALL)
  private List<OrderItem> items;
}`,
      },
    },
  ],

  infra: [
    {
      name: "Kubernetes",
      icon: si("kubernetes"),
      color: "#326CE5",
      url: "https://kubernetes.io",
      description:
        "Deployments, services and probes to keep microservices running.",
      visual: {
        type: "terminal",
        lines: [
          { k: "cmd", text: "kubectl get pods" },
          { k: "out", text: "NAME              READY  STATUS", tone: "muted" },
          { k: "out", text: "gateway-7d9f      1/1    Running", tone: "ok" },
          { k: "out", text: "product-5c8b      1/1    Running", tone: "ok" },
          { k: "out", text: "order-6f4d        1/1    Running", tone: "ok" },
          { k: "out", text: "auth-8b2c         0/1    Pending", tone: "warn" },
        ],
      },
    },
    {
      name: "Docker",
      icon: si("docker"),
      color: "#2496ED",
      url: "https://www.docker.com",
      description:
        "Every service containerised and the whole system up with one command.",
      visual: {
        type: "terminal",
        lines: [
          { k: "cmd", text: "docker compose up -d" },
          { k: "out", text: "✔ Network barcode_default  Created", tone: "muted" },
          { k: "out", text: "✔ Container eureka         Started", tone: "ok" },
          { k: "out", text: "✔ Container gateway        Started", tone: "ok" },
          { k: "out", text: "✔ Container product-svc    Started", tone: "ok" },
          { k: "out", text: "✔ Container order-svc      Started", tone: "ok" },
        ],
      },
    },
    {
      name: "Apache Kafka",
      icon: si("apachekafka", "white"),
      color: "#94A3B8",
      url: "https://kafka.apache.org",
      description:
        "Event streams between services, so nothing waits on anything else.",
      visual: {
        type: "terminal",
        lines: [
          { k: "cmd", text: "kafka-console-consumer \\" },
          { k: "out", text: "    --topic order.placed", tone: "muted" },
          { k: "out", text: '{"orderId":1042,"total":2499}', tone: "accent" },
          { k: "out", text: '{"orderId":1043,"total":899}', tone: "accent" },
          { k: "out", text: '{"orderId":1044,"total":4150}', tone: "accent" },
          { k: "out", text: "waiting for events…", tone: "muted" },
        ],
      },
    },
    {
      name: "Spring Cloud",
      icon: si("spring"),
      color: "#6DB33F",
      url: "https://spring.io/projects/spring-cloud",
      description:
        "Discovery, routing and service-to-service calls for my microservices.",
      visual: {
        type: "menu",
        title: "Services",
        items: ["Eureka Registry", "API Gateway", "Feign Client", "Config"],
      },
    },
    {
      name: "GitHub Actions",
      icon: si("githubactions"),
      color: "#2088FF",
      url: "https://github.com/features/actions",
      description:
        "Pipelines that build, test and publish images on every push.",
      visual: {
        type: "terminal",
        lines: [
          { k: "out", text: "✓ Checkout", tone: "ok" },
          { k: "out", text: "✓ Set up JDK 17", tone: "ok" },
          { k: "out", text: "✓ mvn -B verify", tone: "ok" },
          { k: "out", text: "✓ docker build -t api:sha", tone: "ok" },
          { k: "out", text: "✓ docker push", tone: "ok" },
          { k: "out", text: "● Deploy to cluster", tone: "warn" },
        ],
      },
    },
  ],

  tools: [
    {
      name: "Git",
      icon: si("git"),
      color: "#F05032",
      url: "https://git-scm.com",
      description:
        "Small commits, clear branches and history that explains itself.",
      visual: {
        type: "terminal",
        lines: [
          { k: "cmd", text: "git log --oneline --graph" },
          { k: "out", text: "* 3f2a91c feat: orders api", tone: "accent" },
          { k: "out", text: "* 8c1d0e4 fix: jwt cookie expiry", tone: "default" },
          { k: "out", text: "| * 51b7a2e feat: gig search", tone: "default" },
          { k: "out", text: "|/", tone: "muted" },
          { k: "out", text: "* 0a9e3f1 chore: docker compose", tone: "default" },
        ],
      },
    },
    {
      name: "Postman",
      icon: si("postman"),
      color: "#FF6C37",
      url: "https://www.postman.com",
      description:
        "Exercising every endpoint before the front-end ever touches it.",
      visual: {
        type: "requests",
        rows: [
          { method: "GET", path: "/api/products", status: 200, time: "84ms" },
          { method: "POST", path: "/api/auth/login", status: 200, time: "132ms" },
          { method: "POST", path: "/api/orders", status: 201, time: "210ms" },
          { method: "GET", path: "/api/orders/1042", status: 200, time: "61ms" },
          { method: "DELETE", path: "/api/cart/7", status: 204, time: "48ms" },
        ],
      },
    },
    {
      name: "GitHub",
      icon: si("github", "white"),
      color: "#8B949E",
      url: "https://github.com/aamiraliv",
      description:
        "Where every project lives — open source, reviewable, and up to date.",
      visual: {
        type: "menu",
        title: "Pinned",
        items: ["Barcode", "Fiverr-Clone", "UrbanStream", "Docker-K8s-CI_CD"],
      },
    },
    {
      name: "Swagger",
      icon: si("swagger"),
      color: "#85EA2D",
      url: "https://swagger.io",
      description:
        "OpenAPI docs generated from the code, so the contract never drifts.",
      visual: {
        type: "requests",
        rows: [
          { method: "GET", path: "/products" },
          { method: "GET", path: "/products/{id}" },
          { method: "POST", path: "/orders" },
          { method: "PUT", path: "/orders/{id}/status" },
          { method: "DELETE", path: "/cart/{itemId}" },
        ],
      },
    },
    {
      name: "Stripe",
      icon: si("stripe"),
      color: "#635BFF",
      url: "https://stripe.com",
      description:
        "Checkout sessions and webhooks for taking payments safely.",
      visual: {
        type: "metric",
        ghost: "Pending",
        value: "₹2,499.00",
        caption: "Payment succeeded",
        command: "Create checkout session",
        hint: "stripe",
      },
    },
    {
      name: "Razorpay",
      icon: si("razorpay", "3395FF"),
      color: "#3395FF",
      url: "https://razorpay.com",
      description:
        "Indian payment flows with order creation and signature verification.",
      visual: {
        type: "metric",
        ghost: "Created",
        value: "₹1,299.00",
        caption: "Payment captured",
        command: "Verify signature",
        hint: "razorpay",
      },
    },
    {
      name: "Cloudinary",
      icon: si("cloudinary"),
      color: "#3448C5",
      url: "https://cloudinary.com",
      description:
        "Media uploads, on-the-fly transforms and lighter images everywhere.",
      visual: {
        type: "metric",
        ghost: "2.4 MB",
        value: "186 KB",
        caption: "Optimised · webp",
        command: "Upload & transform",
        hint: "cloudinary",
      },
    },
    {
      name: "Render",
      icon: si("render", "white"),
      color: "#46E3B7",
      url: "https://render.com",
      description:
        "Hosting for the Spring Boot services with deploys straight from Git.",
      visual: {
        type: "metric",
        ghost: "Building",
        value: "Live",
        caption: "Deploy succeeded · 1m 12s",
        command: "Deploy latest commit",
        hint: "render",
      },
    },
    {
      name: "Vercel",
      icon: si("vercel", "white"),
      color: "#A1A1AA",
      url: "https://vercel.com",
      description:
        "Preview deploys for every React front-end branch, production on merge.",
      visual: {
        type: "metric",
        ghost: "Queued",
        value: "Ready",
        caption: "Production · built in 34s",
        command: "Promote to production",
        hint: "vercel",
      },
    },
    {
      name: "IntelliJ IDEA",
      icon: si("intellijidea", "white"),
      color: "#FE315D",
      url: "https://www.jetbrains.com/idea/",
      description:
        "Where the Java gets written, refactored and debugged every day.",
      visual: {
        type: "menu",
        title: "Actions",
        items: ["Run 'Application'", "Debug", "Rename…", "Find Usages"],
      },
    },
  ],

  design: [
    {
      name: "Illustrator",
      icon: dv("illustrator/illustrator-plain.svg"),
      color: "#FF9A00",
      url: "https://www.adobe.com/products/illustrator.html",
      description:
        "Logos, icons and clean vector marks that scale to any size.",
      visual: {
        type: "menu",
        title: "Artboards",
        items: ["Logo", "Icon set", "Illustrations", "Export"],
      },
    },
    {
      name: "Figma",
      icon: si("figma"),
      color: "#A259FF",
      url: "https://www.figma.com",
      description:
        "Wireframes, flows and architecture diagrams before any code is written.",
      visual: {
        type: "menu",
        title: "Pages",
        items: ["Wireframes", "Components", "Prototype", "Handoff"],
      },
    },
    {
      name: "Photoshop",
      icon: dv("photoshop/photoshop-original.svg"),
      color: "#31A8FF",
      url: "https://www.adobe.com/products/photoshop.html",
      description:
        "Retouching, compositing and colour grading for visual assets.",
      visual: {
        type: "menu",
        title: "Layers",
        items: ["Background", "Portrait", "Colour grade", "Glow"],
      },
    },
    {
      name: "Canva",
      icon: dv("canva/canva-original.svg"),
      color: "#00C4CC",
      url: "https://www.canva.com",
      description:
        "Quick social posts, thumbnails and decks when speed beats pixels.",
      visual: {
        type: "menu",
        title: "Designs",
        items: ["Social posts", "Presentations", "Thumbnails", "Resume"],
      },
    },
  ],
};
