# DRIP — AI-Powered Image Editing Studio

DRIP is an open-source, browser-based AI photo editing studio built with React, TypeScript, Vite, and Google Gemini. It combines localized neural retouching, multi-garment apparel try-on, subject-aware typography (text behind subject), client-side background removal, and real-time adjustments.

## Features

- **AI Imagine & Reimagine**: Generate new scenes or transform existing photos with Gemini (`gemini-3-pro-image-preview`).
- **Apparel Try-On Lab**: Click a hotspot on a subject and fit multiple garments simultaneously with lighting and shadow matching.
- **Subject-Aware Typography**: Client-side neural background removal (`@imgly/background-removal`) lets you place custom text layers *behind* the foreground subject.
- **Filters & Adjustments**: Apply AI-driven cinematic styles, fine-tuned adjustments, and real-time native slider filters (brightness, contrast, saturation, exposure).
- **Prompt Enhancement**: Optional Groq LLaMA (`llama-3.3-70b-versatile`) integration to expand short prompts into detailed instructions.
- **Bring Your Own Key (BYOK) & Guest Mode**: Works locally without Firebase; users can also enter their own Gemini API key directly in the browser session modal.
- **Optional Cloud Auth & Archive**: Connect your own Firebase Auth, Firestore, and Cloudinary project for user accounts and image history.

## Demo & Before / After Showcase

<video src="public/assets/drip_promo.mp4" poster="docs/screenshots/01-landing-hero.png" controls muted playsinline width="100%"></video>

> **Watch the full beat-synced promo video**: [public/assets/drip_promo.mp4](public/assets/drip_promo.mp4)

| Before | After |
|---|---|
| ![Before Car](public/assets/car_before.jpg) | ![After Car](public/assets/car_after.jpg) |
| ![Before Portrait](public/assets/ronaldo.jpg) | ![After Portrait](public/assets/after_ronaldo.jpg) |

### App Page Screenshots (`docs/screenshots/`)

| Landing Page (`/`) | Auth Page (`/auth`) | Editor Workspace (`/editor`) |
|---|---|---|
| ![Landing Page](docs/screenshots/01-landing-hero.png) | ![Auth Page](docs/screenshots/02-auth-page.png) | ![Editor Workspace](docs/screenshots/03-editor-page.png) |

## Tech Stack

- **Frontend**: React 18, TypeScript, Vite, React Router, GSAP, `react-image-crop`
- **AI**: `@google/genai` (Gemini), Groq API (optional prompt enhancement), `@imgly/background-removal` (in-browser WASM/ONNX)
- **Cloud (Optional)**: Firebase Auth & Firestore, Cloudinary

## Getting Started

### Prerequisites

- Node.js 18+

### Installation

1. Clone the repository and install dependencies:
   ```bash
   npm install
   ```

2. Create your environment file from the template:
   ```bash
   cp .env.example .env
   ```

3. Configure your keys in `.env`:
   - **Minimal setup (Local / Guest mode)**: Set `VITE_GEMINI_API_KEY` (or leave it blank and enter your key in the in-app modal when prompted).
   - **Full setup (Auth & Cloud Archive)**: Also fill in `VITE_FIREBASE_*`, `VITE_CLOUDINARY_*`, and optionally `VITE_GROQ_API_KEY`.
   - If using Firebase Auth, add your local/production domain (e.g. `localhost`) under **Firebase Console → Authentication → Settings → Authorized domains**.

4. Start the development server:
   ```bash
   npm run dev
   ```
   The app runs on `http://localhost:3000`.

### Build

```bash
npm run build
npm run preview
```

## License

Licensed under the [Apache License 2.0](LICENSE).
