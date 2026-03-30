export type Lesson = {
  slug: string;
  title: string;
  summary: string;
  concepts: string[];
  whyItMatters: string;
  experiments: string[];
};

export const lessons: Lesson[] = [
  {
    slug: "server-vs-client",
    title: "Server vs Client Components",
    summary:
      "Understand why some code runs on the server and some runs in the browser.",
    concepts: [
      "App Router pages are Server Components by default",
      'The "use client" directive creates a client boundary',
      "Client Components can use state, effects, and browser APIs",
    ],
    whyItMatters:
      "This split is one of the biggest differences between plain React and Next.js. It affects performance, security, and how you structure files.",
    experiments: [
      "Open src/app/page.tsx and see that it is async and fetches data on the server.",
      "Open src/components/learning-playground.tsx and notice the \"use client\" line at the top.",
      "Try moving useState into a Server Component and observe the error Next.js gives you.",
    ],
  },
  {
    slug: "dynamic-routes",
    title: "Dynamic Routes and URL Params",
    summary:
      "Learn how folder names like [slug] map URL values into your page code.",
    concepts: [
      "A folder named [slug] creates a dynamic route segment",
      "Route params are passed as a promise in App Router pages",
      "generateStaticParams lets you prebuild known dynamic pages",
    ],
    whyItMatters:
      "Most real apps have URLs that depend on data, such as product pages, blog posts, and user profiles.",
    experiments: [
      "Visit /lessons/dynamic-routes and inspect the slug shown on screen.",
      "Open src/app/lessons/[slug]/page.tsx and follow how params are awaited.",
      "Change one slug in src/lib/lessons.ts and reload the page.",
    ],
  },
  {
    slug: "data-persistence",
    title: "Persistence: localStorage vs Database",
    summary:
      "Compare browser-only persistence with server-side persistence in SQLite.",
    concepts: [
      "localStorage only exists in the browser",
      "Database code stays on the server",
      "Route Handlers bridge client-side UI and database operations",
    ],
    whyItMatters:
      "Modern apps often combine fast local UI state with durable server-side storage.",
    experiments: [
      "Add tasks on the home page, refresh, and confirm localStorage keeps them.",
      "Create a note on /database, then rebuild or reload and see SQLite preserve it.",
      "Compare src/components/learning-playground.tsx with src/lib/database.ts.",
    ],
  },
];

export function getLessonBySlug(slug: string) {
  return lessons.find((lesson) => lesson.slug === slug);
}
