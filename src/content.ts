export const LINKS = {
  github: 'https://github.com/utkarshraj11',
  linkedin: 'https://www.linkedin.com/in/utkarshraj11/',
  email: 'utkarsh.alok26@gmail.com',
  resume: `${import.meta.env.BASE_URL}resume.pdf`,
};

/** The avatar. Drop a square photo at public/portrait.jpg and it's picked up at build time; until then, initials. */
export const PORTRAIT_URL: string | null = __HAS_PORTRAIT__ ? `${import.meta.env.BASE_URL}portrait.jpg` : null;

export const FACTS: ReadonlyArray<readonly [string, string]> = [
  ['now', 'M.S. Computer Science, UC Riverside'],
  ['prev', 'Full Stack Developer, Hewlett Packard Enterprise'],
  ['based', 'Riverside, California'],
  ['next', 'Summer 2027 software engineering internships'],
];

export const WORK = [
  {
    org: 'Hewlett Packard Enterprise',
    dates: '08/2021 – 02/2026',
    role: 'Full Stack Developer · Bengaluru, India',
    body: 'Product and platform work side by side. I built a distributed real-time messaging service (chat, notifications, email-to-chat) reused by 3 platforms, and was a core contributor to a multi-tenant GitOps platform on Azure Kubernetes Service serving 17+ teams and 100+ microservices. I also tuned data services ingesting 1M+ records/hour from 15s fetches to 3s, and helped migrate critical applications to HPE Private Cloud, cutting $900K in annual cloud costs.',
  },
  {
    org: 'PES University',
    dates: '01/2022 – 05/2022',
    role: 'Teaching Assistant, Image Processing and Computer Vision',
    body: 'Built hands-on lab assignments in Python with OpenCV and NumPy covering image segmentation, cropping and edge detection.',
  },
  {
    org: 'Mast Global',
    dates: '01/2021 – 06/2021',
    role: 'Intern, Digital Process Automation',
    body: 'Cut real-time stock data fetch time from 4 hours to 30 minutes by moving Selenium WebDriver automation to a scheduled service.',
  },
];

/** `tagline` is the short line shown in the list. `code` (repo) and `site` (live site) are optional; each shows as a link only if set. */
export const PROJECTS: ReadonlyArray<{ title: string; tagline: string; body: string; tags: string; code?: string; site?: string }> = [
  {
    title: 'BF16 Floating-Point Unit',
    tagline: 'Native bfloat16 FPU in Verilog RTL',
    body: 'Co-designed (team of 3, UCR CS220) a native bfloat16 FPU that replaces an OpenCores FP32 unit behind the same interface, cutting area 85% and the clock period from 36 ns to 7.25 ns in Synopsys Design Compiler (SAED32). Verified bit-exact against Python reference models over 1.8M equivalence vectors and gate-level simulation, then ran MNIST inference through the RTL with Verilator at 98.0% accuracy, matching FP32 on every image.',
    tags: 'verilog · synopsys dc · verilator · python',
    code: 'https://github.com/utkarshraj11/bf16-fpu-rtl',
  },
  {
    title: 'Grove Glyphs',
    tagline: 'Developer icons drawn in characters',
    body: 'An open-source set of 68 icons for developer tools and concepts, drawn in the same characters as this site. Each icon is a text file that becomes an SVG, a React component or terminal art, published on npm. The website lets you search and copy them, or redraw your own SVG in the same style, right in the browser.',
    tags: 'typescript · react · svg · node.js · npm',
    code: 'https://github.com/utkarshraj11/grove-glyphs',
    site: 'https://utkarshraj11.github.io/grove-glyphs/',
  },
  {
    title: 'Slice by Slice',
    tagline: 'Realistic 3D pizza map of NYC and Hoboken',
    body: 'An interactive 3D map of 13 pizzerias across Hoboken, Manhattan and Brooklyn, seen from the air and built almost entirely from code in three.js. Each storefront stands on its real street, modelled on public building records and street photos, and clouds cover the parts of the map with no pizzeria. See it by day or at dusk, step inside any of the shops, or share a link to any place.',
    tags: 'typescript · react · three.js · vite',
    code: 'https://github.com/utkarshraj11/slicebyslice',
    site: 'https://utkarshraj11.github.io/slicebyslice/',
  },
  {
    title: 'Web Search Engine',
    tagline: 'Crawler, PageRank and BM25 search',
    body: 'A multithreaded, robots.txt-compliant crawler, a PageRank scorer over the link graph, and a Lucene BM25 index served through a Flask search UI.',
    tags: 'python · pylucene · flask · docker',
  },
  {
    title: 'Predictive Reply Suggestions',
    tagline: 'AI replies for chat, hackathon winner',
    body: "AI reply suggestions for HPE's Workbench chat; users approve or edit every one. Winner, HPE DT Hackathon 2023.",
    tags: 'react · power automate · ai builder',
  },
];

export const STACK: ReadonlyArray<readonly [string, string]> = [
  ['Languages', 'Python, Java, TypeScript, JavaScript, SQL, Groovy, Bash'],
  ['Frameworks', 'React, Node.js, NestJS, Express.js, Spring Boot, Flask, Dapr, Socket.IO, Prisma, Jest'],
  ['Data & messaging', 'PostgreSQL, SQL Server, MongoDB, Cosmos DB, Redis, Elasticsearch, Azure Event Hub'],
  ['Cloud & DevOps', 'Azure, AKS, Kubernetes, Docker, Helm, Terraform, ArgoCD, Jenkins, GitHub Actions, Istio, Prometheus, Grafana'],
];
