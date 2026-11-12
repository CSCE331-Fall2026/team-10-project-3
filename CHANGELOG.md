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
