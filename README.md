# 🧠 NeuroFlow AI (MoodVille)

**NeuroFlow AI** (also known as **MoodVille**) is a gamified mental wellness application that helps users track their mood, complete wellness quests, and build a vibrant virtual city reflected by their mental state.

![Moodi Mascot](attached_assets/generated_images/moodi_mascot_character.png)

## ✨ Features

- **🎭 Mood Tracking**: Log your daily mood and intensity to track emotional patterns over time.
- **🏙️ Gamified City Building**:
    - Your progress is visualized as a 3D city.
    - Earn resources like **Sunlight**, **Water**, **Stone**, and **Energy** by completing wellness tasks.
    - Watch your city grow as you maintain your streak and mental well-being.
- **📋 Daily Quests**: Simple, actionable wellness tasks (e.g., "Take 3 deep breaths", "Walk 200 steps").
- **🤖 Moodi AI Companion**: A therapeutic chatbot powered by **Google Gemini** to provide empathetic support and active listening.
- **📊 Analytics**: Visualize mood history and streaks.

## 🛠️ Tech Stack

- **Frontend**: React 19, Vite, Tailwind CSS 4, Radix UI, Three.js (for 3D city).
- **Backend**: Express.js, Node.js.
- **Database**: PostgreSQL (via Drizzle ORM). *Includes an in-memory fallback for local development.*
- **AI**: Google Gemini API (`@google/genai`).

## 🚀 Getting Started

### Prerequisites

- Node.js (v20 or higher)
- npm

### Installation

1.  **Clone the repository:**
    ```bash
    git clone https://github.com/Sarthak696969/NeuroFlow-AI.git
    cd NeuroFlow-AI
    ```

2.  **Install dependencies:**
    ```bash
    npm install
    ```

3.  **Set up Environment Variables:**
    Create a `.env` file in the root directory. You can start by copying a template if one exists, or add the following:
    ```env
    # Optional: For persistent storage
    DATABASE_URL=postgres://user:password@host:port/dbname

    # Optional: For AI Chatbot features
    GEMINI_API_KEY=your_gemini_api_key_here
    ```
    *Note: If no `DATABASE_URL` is provided, the app will use an in-memory database (data resets on restart).*

4.  **Run the development server:**
    ```bash
    npm run dev
    ```

5.  **Open the app:**
    Visit [http://localhost:5000](http://localhost:5000) in your browser.

## 🤝 Contributing

Contributions are welcome! Please feel free to submit a Pull Request.

## 📄 License

This project is licensed under the MIT License.
