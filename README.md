# Exam Planner

A study planner built with HTML, CSS, and JavaScript. Add your subjects and exam dates, list the topics you need to study, and see how ready you are and how many days are left.

**Live Site:**

## Features

- Subjects with an exam date and notes
- Your own topic checklist for every subject: add, edit, check off, delete
- Readiness percentage for each subject and overall
- Countdown to every exam: days left, tomorrow, today, or passed
- Upcoming and Past tabs
- Works like a phone app: install it from the browser, and it also works offline
- Undo after deleting
- Responsive layout, data saved in the browser (localStorage)

## Run

Open `index.html` in a browser, or serve the folder with Live Server to try the installable app.

## Install on your phone

Open the live link in Chrome or Safari, then choose Add to Home Screen.

## Project structure

```
exam-planner/
├── index.html
├── README.md
├── manifest.webmanifest
├── sw.js
├── icons/
├── css/style.css
└── js/
    ├── app.js
    ├── render.js
    └── store.js
```