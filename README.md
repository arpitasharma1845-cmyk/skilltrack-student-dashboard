# SkillTrack – Student Learning and Productivity Dashboard

![HTML5](https://img.shields.io/badge/HTML5-E34F26?style=for-the-badge&logo=html5&logoColor=white)
![CSS3](https://img.shields.io/badge/CSS3-1572B6?style=for-the-badge&logo=css3&logoColor=white)
![JavaScript](https://img.shields.io/badge/JavaScript-F7DF1E?style=for-the-badge&logo=javascript&logoColor=black)
![LocalStorage](https://img.shields.io/badge/Storage-Browser%20LocalStorage-7158E2?style=for-the-badge)

SkillTrack is a responsive, browser-based learning productivity dashboard for students. It brings task management, scheduling, learning analytics, gamification, profile preferences, and local study guidance into one focused workspace.

The application runs entirely in the browser and stores student data locally. It does not require an account, backend service, external API, or API key.

---

## Problem Statement

Students often manage assignments, study schedules, progress, and motivation across separate tools. This can make it difficult to identify priorities, track consistency, and understand whether learning goals are moving forward.

## Proposed Solution

SkillTrack provides a single dashboard where students can:

- Create and manage learning tasks.
- Schedule work on a monthly calendar.
- Review weekly progress and completion trends.
- Build streaks and earn XP through completed work.
- Unlock achievements and monitor learning levels.
- Receive rule-based study suggestions from the local assistant.
- Customize profile preferences and export their data.

---

## Main Features

| Feature | Description |
|---|---|
| **Student Dashboard** | Displays task totals, completed work, completion rate, streaks, XP, level, achievements, and weekly activity. |
| **Task Management** | Add, edit, complete, uncomplete, filter, search, and delete learning tasks. |
| **Study Planner and Calendar** | Navigate months, select dates, schedule tasks, assign priorities, and review overdue or upcoming deadlines. |
| **Weekly Learning Analytics** | Shows completed tasks for the current day and the six preceding days. |
| **XP Points and Achievements** | Awards 10 XP per unique completed task and includes Beginner, Intermediate, Advanced, and Master levels. |
| **AI Study Assistant** | Provides local, rule-based smart suggestions for study plans, next tasks, progress insights, and goal breakdowns. |
| **Student Profile and Settings** | Saves a display name, email, reminder preference, compact-task preference, and theme. |
| **Data Export** | Downloads task and application data as JSON or tasks as CSV. |
| **Landing Page** | Introduces SkillTrack and provides direct navigation into the dashboard. |
| **Light and Dark Modes** | Applies the selected theme across the landing page and dashboard. |

> **Assistant clarification:** The “AI Study Assistant” currently uses deterministic local rules based on the student's SkillTrack data. It does not connect to a live AI provider and does not generate responses from a remote AI model.

---

## Technologies Used

| Technology | Purpose |
|---|---|
| **HTML5** | Page structure, semantic sections, forms, and accessible controls |
| **CSS3** | Responsive layouts, component styling, animations, and light/dark themes |
| **Vanilla JavaScript** | Application state, interactions, calculations, exports, and DOM rendering |
| **Browser LocalStorage** | Persistence for tasks, rewards, settings, theme, and assistant history |
| **Blob and Object URLs** | Client-side JSON and CSV downloads |
| **Google Fonts** | Inter typeface loaded through CSS |

No frontend framework, package manager, build system, or external JavaScript library is currently required.

---

## Project Structure

```text
skilltrack-student-dashboard/
├── index.html      # Landing page and complete dashboard interface
├── style.css       # Shared responsive styling, themes, layouts, and animations
├── script.js       # Application logic, persistence, calculations, and exports
└── README.md       # Project documentation
```

---

## Installation

### Prerequisites

- A modern browser such as Chrome, Edge, Firefox, or Safari.
- Optional: Python 3 for a simple local development server.

### Option 1: Open Directly

1. Download or clone the project.
2. Open `index.html` in a browser.

Some browser environments restrict downloads or LocalStorage behavior for local files. A local server is recommended.

### Option 2: Run with Python

From the project directory:

```bash
python -m http.server 8000
```

Then open:

```text
http://localhost:8000
```

### Option 3: Run with VS Code

Open the project folder in VS Code and use a Live Server extension or another local static-server task.

---

## How to Use SkillTrack

### 1. Explore the Landing Page

- Use **Home**, **Features**, and **About** to navigate the landing page.
- Select **Get Started** to open the dashboard.
- Use **Back to home** in the dashboard to return to the landing page.

### 2. Manage Learning Tasks

1. Enter a task name.
2. Select a category.
3. Select **Add**.
4. Use the checkbox to complete or uncomplete a task.
5. Use the edit icon to update the task name or category.
6. Use the delete icon to remove the task.
7. Use All, Pending, Completed, or Search to filter the list.

### 3. Use the Study Planner

1. Open **Study Planner** from the sidebar.
2. Navigate between months.
3. Select a date.
4. Enter a task name, category, priority, and due date.
5. Select **Add to planner**.
6. Edit, complete, or delete scheduled tasks from the selected-date panel.
7. Review overdue and upcoming deadline summaries.

### 4. Review Progress

- Check dashboard statistics for task totals, completion rate, and streak.
- Review the seven-day learning chart.
- Open **Learning Goals** to see category completion progress.
- Open **Achievements** to view unlocked badges and progress toward locked badges.

### 5. Use the Smart Study Assistant

Use the quick actions to:

- Create a study plan.
- Find the next recommended task.
- Analyze progress and missed deadlines.
- Break down a learning goal.

The assistant reads existing tasks, deadlines, priorities, goals, streak, XP, and level information. It does not change task data.

### 6. Customize and Export Data

1. Open **Profile & Settings**.
2. Save a display name and email.
3. Toggle weekly reminders and compact task cards.
4. Use **Export JSON** for application data or **Export CSV** for task rows.

---

## LocalStorage Data

SkillTrack stores data under these browser keys:

| Key | Content |
|---|---|
| `skilltrackTasks` | Tasks, categories, completion state, completion dates, due dates, priorities, and XP flags |
| `skilltrackRewards` | XP, completed task IDs, unlocked achievements, and completed goal categories |
| `skilltrackSettings` | Profile details and workspace preferences |
| `skilltrackTheme` | Selected light or dark theme |
| `skilltrackAssistantHistory` | Stored assistant conversation messages |

Clearing browser storage removes locally saved SkillTrack data. Exporting data before clearing storage is recommended.

---

## Screenshots

> Screenshots are not currently included in the repository. Replace the placeholders below with captured images when available.

### Landing Page

![SkillTrack landing page screenshot](screenshots/landing-page.png)

*Placeholder: Add a screenshot of the landing page at desktop width.*

### Student Dashboard

![SkillTrack dashboard screenshot](screenshots/dashboard.png)

*Placeholder: Add a screenshot of the dashboard with populated task statistics.*

### Study Planner

![SkillTrack study planner screenshot](screenshots/study-planner.png)

*Placeholder: Add a screenshot of the monthly calendar and scheduled tasks.*

### Dark Mode

![SkillTrack dark mode screenshot](screenshots/dark-mode.png)

*Placeholder: Add a screenshot showing the dashboard in dark mode.*

---

## Future Improvements

- Add a secure backend for optional live AI assistance.
- Add authenticated cloud synchronization across devices.
- Add user-selectable goal definitions and custom categories.
- Add task reminders and browser notifications.
- Add more detailed weekly and monthly reports.
- Add import support for exported JSON data.
- Add automated tests for task, reward, calendar, and storage behavior.
- Add progressive-web-app support for offline installation.

---

## Author

**Arpita Sharma**

Repository: [`arpitasharma1845-cmyk/skilltrack-student-dashboard`](https://github.com/arpitasharma1845-cmyk/skilltrack-student-dashboard)

---

## License

No license file or explicit license selection currently exists in this repository. All rights are reserved by the author unless a license is added later.
