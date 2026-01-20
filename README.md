# FocusFlow

FocusFlow is a modern study assistant designed to help you build consistent study habits, organize your routine, and visualize your progress with clarity. Track your study sessions by subject, set daily goals, and get actionable insights powered by AI.

## Features

- 📊 Beautiful dashboard with brand-aligned design
- 🟧 Visual breakdown of study time by subject (stacked bar, precision list)
- 📅 Calendar heatmap for consistency tracking
- ✅ Task management with daily targets
- 🌎 Full i18n support (English & Portuguese)
- ☁️ Real-time sync with Firebase Firestore
- 🤖 AI-powered study analysis and motivation

## Getting Started

### Prerequisites
- Node.js (v18+ recommended)
- Firebase project (see FIREBASE_SETUP.md)

### Installation
1. Clone the repository:
   ```bash
   git clone https://github.com/your-username/focusflow.git
   cd focusflow
   ```
2. Install dependencies:
   ```bash
   npm install
   ```
3. Configure your environment variables:
   - Copy `.env.example` to `.env` and fill in your Firebase and Gemini API keys.

4. Start the development server:
   ```bash
   npm run dev
   ```

## Project Structure
- `components/` – React UI components
- `services/` – Firebase and AI integration
- `locales/` – i18n translation files
- `utils/` – Utility functions
- `public/` – Static assets

## Customization
- Edit `locales/en.json` and `locales/pt.json` for translations
- Adjust color palette in `app.css` for branding

## Contributing
Pull requests are welcome! For major changes, please open an issue first to discuss what you would like to change.

---

Made with ❤️ for focused learners.
