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
