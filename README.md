# Student Helpdesk Chatbot - Campusly

An ultra-modern, production-ready Student Helpdesk Chatbot built with a Node.js + Express backend, SQLite database, and a premium Glassmorphism UI.

## 🚀 How to Run Locally

Follow these steps to get the project running on your machine:

1.  **Install Dependencies**:
    Open your terminal in the project root and run:
    ```bash
    npm install
    ```

2.  **Start the Development Server**:
    Run the following command:
    ```bash
    npm run dev
    ```
    This will start the backend server at `http://localhost:3000`.

3.  **Access the Dashboard**:
    Open your browser and go to:
    [http://localhost:3000](http://localhost:3000)

## 🌐 How to Deploy to Vercel

The project is already pre-configured for Vercel deployment using the `vercel.json` and `api/` directory.

1.  **Install Vercel CLI**:
    ```bash
    npm install -g vercel
    ```

2.  **Deploy**:
    Run the following command and follow the prompts:
    ```bash
    vercel
    ```

3.  **Production**:
    To deploy to production, run:
    ```bash
    vercel --prod
    ```

> [!IMPORTANT]
> **SQLite on Vercel**: 
> SQLite is a file-based database. Vercel's serverless functions have an ephemeral (temporary) filesystem. This means that data stored in `users.db` will be **wiped** whenever the function restarts or you redeploy.
> For production data persistence, consider using a cloud database like **Supabase**, **MongoDB Atlas**, or a hosted SQLite service like **Turso**.

## 📂 Project Structure

-   `backend/server.js`: The main Express server for local development.
-   `api/index.js`: Serverless function entry point for Vercel.
-   `frontend/`: Contains the latest UI files (HTML, CSS, JS).
-   `users.db`: SQLite database for storing users and chat history.

## 🛠️ Tech Stack

-   **Frontend**: Vanilla HTML5, CSS3 (Glassmorphism), JavaScript.
-   **Backend**: Node.js, Express.js.
-   **Database**: SQLite3.
-   **Deployment**: Vercel.

## ✨ Features

-   **Authentication**: Email/Password login and registration.
-   **Smart Chatbot**: Context-aware replies for common college queries.
-   **Dashboard**: Quick access categories and feedback system.
-   **Premium Design**: Dark mode support, smooth animations, and mobile-first responsiveness.
