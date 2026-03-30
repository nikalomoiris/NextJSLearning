# Next.js Learning Lab

This project is a practical Next.js learning playground for beginners.

## Run the app

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

## What this app teaches

1. **Server Components (default in App Router)**
	- `src/app/page.tsx` is a Server Component.
	- It fetches external data before rendering the page.

2. **Client Components and the `"use client"` boundary**
	- `src/components/learning-playground.tsx` is a Client Component.
	- It uses browser interactivity and React hooks (`useState`, `useMemo`).

3. **Component communication with props and callbacks**
	- Parent state lives in `learning-playground.tsx`.
	- `task-composer.tsx` sends events up with callbacks.
	- `filter-controls.tsx` and `task-list.tsx` receive state from the parent.

4. **State management basics**
	- Add tasks, toggle completion, and filter tasks.
	- Learn single-source-of-truth state in the parent component.
	- Tasks are now persisted in `localStorage` to demonstrate browser-only APIs.

5. **Route Handlers (`app/api/.../route.ts`)**
	- `src/app/api/learning/route.ts` handles `GET` and `POST`.
	- The Client Component calls this API route with `fetch`.

6. **Talking to the outside world**
	- Server-side: `src/lib/advice.ts` fetches from a public API.
	- API route: `GET /api/learning` fetches GitHub Zen text on the server.

7. **Dynamic routes and URL params**
	- `src/app/lessons/[slug]/page.tsx` shows how route params flow from the URL into the page.
	- `generateStaticParams()` prebuilds known lesson pages.

8. **Database-backed CRUD**
	- `src/app/database/page.tsx` reads SQLite data on the server.
	- `src/app/api/notes/route.ts` and `src/app/api/notes/[id]/route.ts` implement create, update, and delete.
	- `src/lib/database.ts` owns the SQLite logic.

9. **TypeScript fundamentals inside a real app**
	- `src/app/typescript/page.tsx` explains object types, typed props, union types, route-aware types, and type guards.
	- The examples on that page point back to the real files that use each pattern.

## Suggested learning order

1. Read `src/app/page.tsx`.
2. Read `src/components/learning-playground.tsx`.
3. Read `src/components/task-composer.tsx` and `src/components/task-list.tsx`.
4. Read `src/app/api/learning/route.ts`.
5. Read `src/app/typescript/page.tsx`.
6. Read `src/app/lessons/[slug]/page.tsx`.
7. Read `src/app/database/page.tsx` and `src/lib/database.ts`.
8. Run the app and test the buttons in the browser.

## Next steps to practice

1. Add a delete button for tasks.
2. Add search params to the lessons page.
3. Add editing for database notes instead of just toggle/delete.
4. Replace raw SQLite helpers with Prisma once the basics feel comfortable.
