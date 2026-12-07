# AI Usage

---

## AI Usage in Docker
**Prompts:**
- **Input:** "Look at my compose.yml, my two Dockerfiles, and my pom.xml. [insert all of these files]. My frontend is using ts, js, html, css, react, vite. Check my Dockerfiles to make sure they're correct."
- **Output**: Text telling me what to correct. Once I manually implemented its recommendations, my output was the current Dockerfiles and compose.yml.
## AI Usage for Style Guide
**Prompts:**
- "Take my python style guide and make a corresponding one for ts/html, kotlin, and css. Make sure they outputs are in uncompiled markdown"
- In components, pages, and services, find tsx files that do not follow the typescript style guide and reformat them. If there are functions missing comments, add the proper JSDoc comments. 
- Go through all of the frontend typescript files and ensure they follow the typescript style guide. Do not change any of the functionality of the code or any of the contents of the code, besides comments, whitespace, and other style guide issues. The code itself should byte for byte be the same.
- Create a similar style guide to the existing ones for html.
## AI Usage for Cashier View
**Prompts:**
- "I am working on creating a cashier view for my Panda Express POS system. My goal is to create a page that contains all ordering functionality, condensed into convenient drop-down menus, which a cashier may use to streamline the ordering process. This page should populate the drop-down menus with accurate information from our database, and send information to the check out page. The page should support multiple chosen sides, and mutiple orders of a single entree. I have attached files that explain our backend api, React-based customer view, and functions created to support major functionality. Create a basic frontend setup with core functionaity to built upon during the devlopment process."
## AI Usage For Backend (Spring 3)
**Prompts:**
- "Check the files ManagerModel.java, ServerModel.java, schema.sql, ManagerController.kt, OrderController.kt to make sure they're correct"
- "Update the /reports/sales get endpoint in ManagerController.kt to use RequestParams instead of a request body"
## AI Usage for mobile view
Go through this project and ensure that all the css works for mobile as well. I want to keep the desktop view as it is though. It should just be responsive to mobile. 
- **Input:** "Check the files ManagerModel.java, ServerModel.java, schema.sql, ManagerController.kt, OrderController.kt to make sure they're correct"
- **Output:** Recommendations on what to fix. Once these were implemented, the given files looked as they are now.
- **Input:** "Update the managers/reports/sales and managers/reports/usage/{storage_type} get endpoints in ManagerController.kt to use RequestParams instead of a request body"
- **Output:** The updated methods in commit f5468fb


## AI Usage For Manager View
**Prompt**

You are helping our team (Team 10, CSCE 331 Project 3) build the Sprint 3 manager view for our Panda Express point-of-sale web app. This task covers the manager view's basic functionality and front end. Restricting the manager view to authorized users (role-based access control) is out of scope for this task and is handled separately.

Tech stack: React + TypeScript + Tailwind CSS (Vite) front end; Kotlin/Spring Boot REST controllers over Java/JDBC models; PostgreSQL database; hosted on Render.

Files you have as context:
- team-10-project-3/: a snapshot of our Project 3 repository (front end, back end, style guides, sprint materials).
- Files at the top level (ManagerController.kt, ManagerModel.java, ServerModel.java, OrderController.kt, Customer.kt, schema.sql, CHANGELOG.md): the newest versions from our feature branch. They replace any copies in team-10-project-3/.
- group-10-project-2-1.0.0/: our Project 2 JavaFX manager app, for reference only. Use it to know which features to rebuild, but do not copy its JavaFX code.

Features the manager view must include (from our Project 2 app):
- Home page with navigation between sections, plus a link to the cashier view
- Inventory: item cards; filters (All / Low Stock / Pantry / Freezer / Fridge); edit quantity, restock level, storage type, and shelf life
- Menu configuration: sortable table; edit category, price, and upcharge; switch items between active and inactive
- Order history table
- Analysis: sales report over a date and time range; ingredient usage chart with storage filters; restock report; X-Report (purchases by hour for the current day)

Step 1 – Preview (no production code):
Show me a visual mockup of the manager view covering every feature above. Style it like our existing customer view (Tailwind, our NavBar and card components) and fill it with realistic sample data based on schema.sql. Make it accessible (form labels, color contrast, keyboard navigation), because we will audit it with the WAVE accessibility tool for WCAG 2.2 AA. Then ask me what to change, and revise until I approve.

Step 2 – Plan:
After I approve, list the build units in order: back-end fixes first, then one page at a time. For each unit, name the /managers endpoint it uses and any endpoint that is missing.

Step 3 – Build:
Build one unit at a time. For each unit, give me:
- complete code for each file, with its path in our repo
- a simple explanation of what it does
- a short test I can run to check it works locally
Keep in mind:
- Follow the style guides in team-10-project-3/docs/style-guides/ whenever possible
- Use prepared statements for as many database queries as you can; make any additional endpoints in a separate file
- Never put credentials in code

**Iteration Prompt 1**

General: Also, these designs should work seamlessly with the rest of the project 3. How this page works with our Project 3 home page should be clear as well. Each title of the tabs should have a small descriptor sentence beneath it simmilar to the one on the home page, saying "Sunday...."

Home: So far it looks good! The cashier view button in the nav bar is a little confusing. Right now it seems like it's saying you're in cashier view right now. The how to use the manager view seems a bit useuless and should have some other useful information. 

Inventory: Looks good! The validation is also a great addition. Also, does shelf life need to be specified? Is that a rubric requirement, since the average item would likely have a standard shelf life? Can we reorder the tab, so that Fridge comes before Freezer?

 Menu Configuration: Rather than Edit being above Deactivate under the Actions column, I'd prefer if Deactivate were a simple button as the first column with an appropriate name and Edit was alone as the ending column. 

Order history: I would like a column with the price without tax to the left of the tax column. Is there any reason Status is a required column? When would this been incomplete? Order history should also allow some basic date range and filtering functionality to make it easier to use. The items in the order should alo be accessible from this screen. 

Analysis: There should be a button for  "All" that will show all of these to the left of the four buttons. Make sure to use Title-casing for the buttons and Cards: Sales Report vs Sales report. Sales report and x-report should show revenue rather than quantity. Ingredient usage and restock report should have Fridge written before Freezer in the buttons. X-report should not have an extra table view drop-down, and should show the entire 24-hour day including before 9 AM and after 9 PM.

**Iteration Prompt 2**

General: The "Sunday, December 6, 2026" is only needed on the home page. The rest of the text is good. The Employee button already automatically goes to Cashier view, but this can be changed if needed. 

Home: Looks great! The Off the Menu section seems a little irrelevant. The open inventory should be right below the low stock list. 

Order History: The drop-down doesn't need the price unless it's able to be changed. It is already written above, but a mention of upcharges would be nice. We should be able to adjust how many orders show up on the screen per page.

Ingredient Usage: No need for a table view.

X-Report: The title of the card does not need the "Revenue by Hour Today" text. This information can be mentioned in the line below it if needed. All menu items are assumed, all hours are assumed, and there is no such thing as store hours, so these pieces of information are irrelevant. Do not specify when the store is closed. We are always open since this is a student project.

**Iteration Prompt 3**

Order History: Upcharge should show in text such as (+$1.00) right after the meal option is listed rather than on its own line. The drink mentioned in bold should be removed as it is assumed a drink is part of the bundle. Only mention if additional items are added outside of theh standard bundle. The note about total is unessary, as it is assumed. I need a simplier text than Order per Page as it looks out of place right now, check what other sites use and copy that style. 

X-Report: Use a better word than "Not Yet", something more professional. Grey out the future area so it's clear what is and isn't covered. The should be a lable near the end of the hour markings, so its clear where it ends. I'd move 12 AM to the right end, and leave the left end unmarked.

**Iteration Prompt 4**

Order History: if the drink is an upcharge, mention it like the Walnut Shrimp example not with the Plate. Typially plates with include the cost of a basic drink and this is not needed. 

X-Report: We should be able to see how much each hour made when you hover over it, or even just have it shown by default (or with a toggle) Also the amout made this hour should be shown, only the extra text saying so far was supposed to be removed. No darker blue outline around the current hour. No need for "updating" next to the current hour legend part. Remove the text that says upcoming since the legend shows it. Move the legend to below the chart

**Iteration Prompt 5**

Order history looks good. X report doesn't need hover functionality; the price should be shown by default. If any of the text becomes too big say $1000 in sales, make each bar a little wider. Remove the text explaining hover. Remove the show amounts button. And move the legend above the bars again. Then, generate code.

**Output**
- Team 10 Manager View Mockup
- The respective frontend/src/App.tsx imports and routes
- backend/src/main/java/com/group10/ManagerViewModel.java
- backend/src/main/java/com/group10/api/ManagerViewController.kt
- frontend/src/services/managerRequests.ts
- frontend/src/components/manager/ManagerLayout.tsx
- frontend/src/components/manager/managerUi.tsx
- frontend/src/components/manager/SalesReport.tsx
- frontend/src/components/manager/UsageReport.tsx
- frontend/src/components/manager/RestockReport.tsx
- frontend/src/components/manager/XReport.tsx
- frontend/src/pages/manager/ManagerHome.tsx
- frontend/src/pages/manager/ManagerInventory.tsx
- frontend/src/pages/manager/ManagerMenu.tsx
- frontend/src/pages/manager/ManagerOrders.tsx
- frontend/src/pages/manager/ManagerAnalysis.tsx

## AI Usage for Sprint 3 Documentation

**Prompt 1:**

I need a gameplan for generating and hosting documentation. Needs to cover all files and functions

**Context:**

- `Full Repository (/*)`

**Outputs:**

- Recommendation to use GitHub Pages, directions for directory setup and supplying relevant outputs for documentation generation.
- `Prompt 2`



**Prompt 2:**

Generate GitHub-Flavored Markdown reference docs for these files. For each file: an H2 with the filename, a 1–2 sentence purpose, then a markdown table of every exported function/class/method with columns Signature | Parameters | Returns | Notes. Document every export, including internal helpers. State invariants explicitly (money is integer cents, tax rate 0.0825, base bundle prices Bowl 8.50 / Plate 10.50 / Bigger Plate 12.50, premium upcharges added on top, drinks priced separately). Do not invent behavior — if something is unclear, add `<!-- TODO: verify -->`.

**Inputs:**

- All files of types `*.java` and `*.kt` from `/backend/`
- All files of types `*.ts` and `*.tsx` from `/frontend/`

**Outputs:**

- `/docs/docs-backend.md`
- `/docs/docs-frontend.md`

**Prompt 3:**

Okay, i need an index md file and more instructions on the github pages setup

**Inputs:**

- CLI output of: `tree docs/`

**Outputs:**

- `/docs/index.md`


