# Beginner Project Hub

A collection of beginner-friendly web applications built with React. The project brings four useful mini-apps together behind one simple launcher, with a dark glassmorphism-style interface.

## Projects included

| App | What it does |
| --- | --- |
| **Calculator** | Performs basic arithmetic operations, including addition, subtraction, multiplication, division, and modulo. |
| **Todo App** | Lets you add tasks, mark them as complete, filter tasks by status, and clear completed tasks. Tasks are saved in the browser's local storage. |
| **Notes Taker** | Create, edit, search, and delete notes. Notes are saved in the browser's local storage. |
| **Weather Tracker** | Search for a city and view current weather conditions, temperature, feels-like temperature, humidity, wind speed, and pressure. Weather and geocoding data are provided by the [Open-Meteo API](https://open-meteo.com/). |

## Tech stack

- **React 19** — component-based user interface
- **Vite** — development server and production build
- **React Router** — navigation between the launcher and mini-apps
- **Tailwind CSS 4** — styling and responsive layouts
- **AOS** — scroll and entrance animations
- **Lucide React** — interface icons
- **Browser Local Storage** — persistence for Todo tasks and Notes
- **Open-Meteo** — geocoding and weather data

## Getting started

### Prerequisites

- [Node.js](https://nodejs.org/) (a current LTS release is recommended)
- npm (included with Node.js)

### Install and run locally

1. Clone the repository:

   ```bash
   git clone https://github.com/sushil-devworks/beginner-project-hub.git
   ```

2. Open the project directory:

   ```bash
   cd beginner-project-hub
   ```

3. Install dependencies:

   ```bash
   npm install
   ```

4. Start the development server:

   ```bash
   npm run dev
   ```

5. Open the local URL printed by Vite in your browser.

## Available scripts

| Command | Description |
| --- | --- |
| `npm run dev` | Start the local development server. |
| `npm run build` | Build the app for production. |
| `npm run preview` | Preview the production build locally. |
| `npm run lint` | Run ESLint checks. |

## Project structure

```text
beginner-project-hub/
├── public/
│   ├── favicon.svg
│   └── icons.svg
├── src/
│   ├── assets/
│   ├── components/
│   │   ├── Calc.jsx
│   │   ├── NotesTaker.jsx
│   │   ├── TodoApp.jsx
│   │   └── Weather.jsx
│   ├── App.jsx
│   ├── App.css
│   ├── index.css
│   └── main.jsx
├── index.html
├── package.json
└── vite.config.js
```

## Data and API notes

- Todo tasks and notes are stored in the current browser's local storage. They are not synced between devices or browsers.
- The Weather Tracker uses Open-Meteo's public geocoding and forecast endpoints. It needs an internet connection to retrieve weather data.
- No backend or account system is configured in the current project.

## Contributing

Contributions and beginner-friendly improvements are welcome. You can open an issue to report a bug or suggest an idea, or submit a pull request with a focused change.

When contributing, please keep components readable and test the affected app in the browser.

## License

No license is currently specified for this repository. Please contact the repository owner before reusing or distributing the code.
