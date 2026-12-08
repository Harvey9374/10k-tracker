# React + TypeScript + Vite

This template provides a minimal setup to get React working in Vite with HMR and some ESLint rules.

Currently, two official plugins are available:

- [@vitejs/plugin-react](https://github.com/vitejs/vite-plugin-react/blob/main/packages/plugin-react) uses [Oxc](https://oxc.rs)
- [@vitejs/plugin-react-swc](https://github.com/vitejs/vite-plugin-react/blob/main/packages/plugin-react-swc) uses [SWC](https://swc.rs/)

## React Compiler

The React Compiler is not enabled on this template because of its impact on dev & build performances. To add it, see [this documentation](https://react.dev/learn/react-compiler/installation).

## Expanding the ESLint configuration

If you are developing a production application, we recommend updating the configuration to enable type-aware lint rules:

```js
export default defineConfig([
  globalIgnores(['dist']),
  {
    files: ['**/*.{ts,tsx}'],
    extends: [
      // Other configs...

      // Remove tseslint.configs.recommended and replace with this
      tseslint.configs.recommendedTypeChecked,
      // Alternatively, use this for stricter rules
      tseslint.configs.strictTypeChecked,
      // Optionally, add this for stylistic rules
      tseslint.configs.stylisticTypeChecked,

      // Other configs...
    ],
    languageOptions: {
      parserOptions: {
        project: ['./tsconfig.node.json', './tsconfig.app.json'],
        tsconfigRootDir: import.meta.dirname,
      },
      // other options...
    },
  },
])
```

---

## 10K Tracker — Developer Notes

### Rehab Protocols

All rehab content lives in a single file: `src/data/rehabProtocols.ts`.

**To edit an exercise** (sets, reps, instructions, pain guidance):
Find the exercise by its `id` key in the `REHAB_EXERCISES` object and edit its fields in place. Each exercise has:
- `sets`, `reps` / `holdSecs`, `tempo`, `restSecs` — dose
- `frequencyPerDay` or `frequencyPerWeek` — how often per day/week
- `instructions[]` — step-by-step cues shown when the card is expanded
- `commonMistakes[]` — shown in the expanded card
- `painGuidance` — shown prominently in the card
- `loadProgression` — how to make it harder over time
- `image`, `imageAlt` — see below

**To add a new stage or change stage order:**
Edit the `stages` array inside the relevant protocol in `REHAB_PROTOCOLS`. Each stage has an `exercises` array of exercise `id` strings referencing `REHAB_EXERCISES`.

**To add a new injury type:**
1. Add its `id` to the `InjuryType` union in `src/types.ts`
2. Add its exercises to `REHAB_EXERCISES`
3. Add a full `RehabProtocol` entry to `REHAB_PROTOCOLS`
4. Add its label to the injury picker in `src/views/Plan.tsx`

**Flare rules** (pain thresholds, volume cut, stage drop) are in:
```ts
export const FLARE_RULES = { ... } // bottom of rehabProtocols.ts
```

### Exercise Images

Images are referenced by path in each exercise's `image` field, e.g. `'/images/rehab/iso-calf-straight.jpg'`.

Place images in `public/images/rehab/` and they will be served at that path. If an image is missing or fails to load, the exercise card shows a placeholder emoji (🏋️) automatically — no broken images.

**Recommended image spec:**
- Size: 800 × 500 px (16:9 crop works well at the card width)
- Format: `.jpg` or `.webp`
- Subject: show the starting position and/or the movement; avoid cluttered backgrounds

You can also use a CDN URL as the `image` value — the same fallback applies.

### In-App Medical Disclaimer

The `MEDICAL_DISCLAIMER` string is exported from `rehabProtocols.ts` and rendered at the bottom of the Rehab view. Edit it there if the wording needs updating.

### localStorage Keys Used by Rehab

| Key | Type | Purpose |
|---|---|---|
| `rehabState` | `RehabState` | Active flag, injury type, current stage, dates |
| `rehabCheckins` | `CheckIn[]` | Daily morning check-in history |
| `rehabTestAttempts` | `TestAttempt[]` | Readiness test pass/fail log |
| `rehabFlares` | `FlareLog[]` | Flare events (volume cuts, stage drops) |

---

You can also install [eslint-plugin-react-x](https://github.com/Rel1cx/eslint-react/tree/main/packages/plugins/eslint-plugin-react-x) and [eslint-plugin-react-dom](https://github.com/Rel1cx/eslint-react/tree/main/packages/plugins/eslint-plugin-react-dom) for React-specific lint rules:

```js
// eslint.config.js
import reactX from 'eslint-plugin-react-x'
import reactDom from 'eslint-plugin-react-dom'

export default defineConfig([
  globalIgnores(['dist']),
  {
    files: ['**/*.{ts,tsx}'],
    extends: [
      // Other configs...
      // Enable lint rules for React
      reactX.configs['recommended-typescript'],
      // Enable lint rules for React DOM
      reactDom.configs.recommended,
    ],
    languageOptions: {
      parserOptions: {
        project: ['./tsconfig.node.json', './tsconfig.app.json'],
        tsconfigRootDir: import.meta.dirname,
      },
      // other options...
    },
  },
])
```
