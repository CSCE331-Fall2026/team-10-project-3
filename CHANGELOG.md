## The following files from project 2 received changes:

*Discount.java*
- Added an empty constructor so SpringBoot could convert the object to a JSON body.

*OrderApp.java*
- Changed OrderApp to start the Spring Boot controller rather than the JavaFX one.

*ServerModel.java*
- Changed the implementation of the Meals ArrayList to use a LinkedHashMap, that way meal ids would not change if a meal was removed from the order.
- Added a getMealIds function that returns the ids of each bundle, so the frontend can keep track of each meal in the order.

*pom.xml*
- Removed JavaFX functionality and added Kotlin and Spring Boot functionality so the current tech stack is runnable.

## The following updates were made to Sprint Goals

*post-sprint 1*
- Sprint 2 will still cover manager view functionality from Project 2
- Sprint 2 will now also include...
  - authentication functionality, originally planned for Sprint 1
  - incomplete user story points from Sprint 1, such as a menu filtration system, ingredient details, and best seller icons

*post-sprint 2*
- Sprint 2 will still cover rewards functionality, with a completed backend and authentication setup
- Sprint 2 will not cover frontend rewards functionality, and it will be moved to Sprint 3
- Sprint 2 will not cover manager view functionality, and it will be moved to Sprint 3
- Multiple language functionality is also moved to Sprint 3
