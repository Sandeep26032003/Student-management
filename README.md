# Student Management System

A responsive CRUD-based student management dashboard built with HTML5, CSS3 and vanilla JavaScript (ES6+). No frontend framework or build step is required.

## Run the project
1. Extract `student-management-system.zip`.
2. Open the folder in VS Code or another editor.
3. Run `index.html` using the VS Code Live Server extension (recommended), or serve the folder with any local static web server.
4. The weather panel shows current conditions for Bangalore.

> Weather uses the free Open-Meteo Forecast API and does not require an API key. A network connection is required for live weather.

## Publish on GitHub Pages
1. Push the project to the `main` branch.
2. In the repository, open **Settings → Pages** and set the source to **GitHub Actions**.
3. The included workflow deploys the site on each push. It will be available at `https://sandeep26032003.github.io/Student-management/`.

Student records are stored in each visitor's browser and are not shared between visitors.

## Features
- Create, read, update and delete student records.
- Validate student ID, name, email, phone, department and marks.
- Prevent duplicate student IDs.
- Search by student name and filter by department.
- Sort by name or marks, or by recently added.
- Calculate total students, average marks, number of departments and top performers.
- Assign grades: A+ (90+), A (80–89.9), B (70–79.9), C (60–69.9), D (50–59.9), F (below 50).
- Persist student data and theme preference in `localStorage`.
- Weather panel with loading, success and error states.
- Responsive layout and light/dark theme.

## Files
- `index.html` — semantic page structure and student form.
- `style.css` — responsive layout, components and dark theme.
- `app.js` — CRUD logic, validation, DOM rendering, storage and weather API.

## JavaScript concepts demonstrated
- **Objects and arrays:** each student is an object stored in a students array.
- **Array methods:** `map` updates records, `filter` searches/deletes, `find` locates a record, `reduce` calculates average marks, and `sort` orders the directory.
- **DOM manipulation:** the table and dashboard statistics are re-rendered without reloading the page.
- **Event handling:** submit, click, input and change events; table actions use event delegation.
- **async/await and Fetch API:** `loadWeather()` requests Bangalore weather, and `fetchWeather()` awaits the Open-Meteo HTTP response and JSON body.
- **Error handling:** API errors are caught and presented in the weather panel; localStorage read/write errors are handled.
- **Persistence:** JSON `stringify` and `parse` store student records and theme settings.

## Requirement coverage
| PDF requirement | Implementation |
|---|---|
| FR-01 Registration | Form with required fields and validation |
| FR-02 Student list | Responsive table |
| FR-03 Update | Edit action updates immediately |
| FR-04 Delete | Confirmation prompt before deletion |
| FR-05 Search/filter | Name search and department filter |
| FR-06 Sorting/statistics | Name/marks sorting, average and grades |
| FR-07 Data storage | JSON localStorage persistence |
| FR-08 Theme | Persistent light/dark mode |
| FR-09 Dynamic UI | DOM rendering without page reload |
| FR-10 Events | Form, click, input, change and event delegation |

## Testing checklist
- [ ] Add a student with valid data.
- [ ] Try submitting blank or invalid fields.
- [ ] Try adding a duplicate Student ID.
- [ ] Edit an existing student and verify the table/statistics update.
- [ ] Delete a student and test both confirm and cancel.
- [ ] Search by a partial name and filter by department.
- [ ] Test all sorting choices.
- [ ] Refresh the page and confirm student records remain.
- [ ] Switch theme, refresh and confirm theme remains.
- [ ] Confirm the weather panel displays Bangalore conditions.
- [ ] Test weather failure by temporarily disconnecting the network.
- [ ] Check layout at desktop and mobile widths.

## Notes
The PDF specifies HTML, CSS, JavaScript, DOM API and localStorage. This implementation also includes the requested Fetch API weather integration. The dashboard starts empty; student records are added by the user and saved in localStorage. Removing all records leaves the app empty.
