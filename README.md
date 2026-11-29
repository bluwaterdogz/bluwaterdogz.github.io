# BluWaterDogz Portfolio Site

A React + TypeScript portfolio website for showcasing projects, skills, and personal work.

Live site: [https://bluwaterdogz.github.io](https://bluwaterdogz.github.io)

## Stack

- React 19
- TypeScript
- Vite
- React Router
- SCSS Modules
- i18next (multi-language support)
- Zustand (state management)

## What This Project Includes

- Main portfolio pages:
  - Home
  - About
  - Skills
  - Projects
- Dynamic project detail pages (`/project/:id`)
- Microapps section (`/microapps`) with standalone mini apps:
  - [Chameleon multiplayer game](src/pages/microapps/chameleon/README.md)
  - Thai Learning Flashcards
  - Todo App (localStorage + drag/drop categories)
- Storybook for UI/component development

## Getting Started

### 1. Install dependencies

```bash
npm install
```

### 2. Start local dev server

```bash
npm run dev
```

Then open the local URL shown in terminal (typically `http://localhost:5173`).

## Available Scripts

- `npm run dev` - Start Vite dev server
- `npm run build` - TypeScript compile + production build into `dist/`
- `npm run preview` - Preview the production build locally
- `npm run lint` - Run ESLint
- `npm run storybook` - Start the local catalogue using `docs/storybook-config` on port 6006
- `npm run build-storybook` - Build the local catalogue into ignored `docs/storybook/`

## Build and Deploy

Production builds go to the ignored `dist/` directory. The `docs/` directory is reserved for [project documentation](docs/README.md).

[GitHub Actions](.github/workflows/pages.yml) builds and deploys the site when source changes are pushed to `main`. You can also run the workflow manually from the Actions tab on `main`. Repository **Settings → Pages → Source** should be **GitHub Actions**.

To validate locally:

```bash
npm run build
npm run preview
```

Do not commit generated output. See [Build and deployment](docs/deployment.md) for the workflow and hosting details.

## Project Structure (High-Level)

```text
src/
  components/    # Reusable UI components
  layouts/       # Shared layout wrappers
  pages/         # Route-level pages
    microapps/   # Registry and one self-contained directory per microapp
  routes/        # Router config
  service/       # Data/service layer
  stores/        # Zustand stores
  styles/        # Global SCSS and theme variables
```

## Notes

- This site is actively evolving.
- Architecture intentionally favors scalability and separation of concerns.
