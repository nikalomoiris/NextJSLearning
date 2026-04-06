# Next.js Learning Lab

This project is a practical Next.js learning playground for beginners.

## Run the app

```bash
nvm use
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

### Dev server stability note

- The default `npm run dev` uses webpack for stability in this learning app.
- If you want to try Turbopack, run `npm run dev:turbo`.
- This repo targets Node 20-22 (`.nvmrc` is set to `22`).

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

10. **Authentication flow fundamentals**
	- `src/app/auth/page.tsx` gives an interactive login/session/logout playground.
	- `src/app/api/auth/*/route.ts` shows login, session check, protected endpoint, and logout handlers.
	- `src/app/api/auth/sso/google/*/route.ts` shows a basic Google OIDC SSO flow.
	- `src/lib/auth.ts` demonstrates SQLite-backed users, hashed passwords, and revocable server sessions.
	- Server-side page guards and Route Handlers protect selected routes and data endpoints.

## Google SSO setup (optional)

To enable the SSO button on the auth page, configure these environment variables:

```bash
GOOGLE_CLIENT_ID=your-google-oauth-client-id
GOOGLE_CLIENT_SECRET=your-google-oauth-client-secret
```

In your Google OAuth app configuration, add this redirect URI for local development:

```text
http://localhost:3000/api/auth/sso/google/callback
```

If these variables are missing, local username/password login still works and SSO redirects back with a setup error message.

## Suggested learning order

1. Read `src/app/page.tsx`.
2. Read `src/components/learning-playground.tsx`.
3. Read `src/components/task-composer.tsx` and `src/components/task-list.tsx`.
4. Read `src/app/api/learning/route.ts`.
5. Read `src/app/typescript/page.tsx`.
6. Read `src/app/lessons/[slug]/page.tsx`.
7. Read `src/app/database/page.tsx` and `src/lib/database.ts`.
8. Read `src/app/auth/page.tsx` and `src/lib/auth.ts`.
9. Run the app and test the buttons in the browser.

## Next steps to practice

1. Add a delete button for tasks.
2. Add search params to the lessons page.
3. Add editing for database notes instead of just toggle/delete.
4. Replace raw SQLite helpers with Prisma once the basics feel comfortable.
5. Replace demo auth with an auth library (for example NextAuth/Auth.js) and hashed passwords.
