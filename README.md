# TreeLens

TreeLens is a full-stack web application designed to process and visualize complex hierarchical relationships. It takes raw directional edges (like `A->B`), validates them, constructs independent tree structures, and performs cycle detection on the fly. 

This project was built to solve the SRM Full Stack Engineering Challenge.

## Features

- **Strict Validation:** Automatically filters out self-loops, malformed strings, and duplicate edges.
- **Cycle Detection:** Identifies isolated cycles using DFS and flags them accurately without crashing.
- **Multi-parent Resolution:** Enforces a strict first-come-first-serve rule for nodes with multiple parents.
- **Tree Metrics:** Calculates the depth of valid trees and identifies the largest tree root based on lexicographical tiebreakers.
- **Responsive UI:** Built with React and Tailwind CSS, featuring a persistent dark mode toggle and real-time visualization of the resulting hierarchies.

## Tech Stack

- **Frontend:** React (Vite), Tailwind CSS v3, shadcn/ui components, Lucide React
- **Backend:** Node.js, Express, CORS
- **Tooling:** PostCSS, TypeScript

## Running Locally

### Backend Setup

1. Navigate to the backend directory:
   ```bash
   cd backend
   ```
2. Install dependencies:
   ```bash
   npm install
   ```
3. Start the server:
   ```bash
   node server.js
   ```
   The API will be available at `http://localhost:8000/bfhl`.

### Frontend Setup

1. Open a new terminal and navigate to the frontend directory:
   ```bash
   cd frontend
   ```
2. Install dependencies:
   ```bash
   npm install
   ```
3. Start the Vite development server:
   ```bash
   npm run dev
   ```
   Alternatively, you can run `npx vite` directly. The UI will be available at `http://localhost:5173`.

## API Specification

**POST `/bfhl`**

Accepts a JSON payload containing an array of edges.

Request:
```json
{
  "data": ["A->B", "A->C", "B->D"]
}
```

Response:
Returns a structured JSON object containing user identity fields, the parsed hierarchies, identified cycles, invalid/duplicate entries, and an overall summary of the structures.

## License

MIT
