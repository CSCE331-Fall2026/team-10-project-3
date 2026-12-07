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

##  Changes Through Phase 2:

*data_generator.py*
- Added support for the new customer table.

*schema.sql*
- Added a new customer table to store customer data.
- Added a customer foreign key to the customer_order table to link customers to their orders.

*ServerModel.java*
-  Added a Customer object as an attribute to mark the currently logged in customer.
- Added methods pertaining to the logging in and creating a new account.
- Added methods that update and keep track of the customer's score.

*pom.xml*
- Added Google OAuth dependencies, so the backend could connect to authentications.

##  Changes Through Sprint 3:

*schema.sql*
- Added a new role attribute to the customer table to keep track of a customer's permissions.
- Made the email attribute unique to prevent duplicate email entries.

*ServerModel.java*
- Fixed bugs with customer-based methods to make sure the code runs correctly.

*ManagerModel.java*
- Added methods to update and load user information to support manager user control.
- Added an additional profit attribute to the sales report query to increase the information given in the sales report.

*OrderController.kt*
- Fixed bugs with customer-based endpoints to make sure the code runs correctly.
- Added additional HTTP status codes to existing endpoints.

*ManagerController.kt*
- Filled out the controller with endpoints relating to all important manager functions.

*Customer.kt*
- Added role attribute to reflect updated schema.

*SaleRow.java*
- Added an additional attribute to reflect new sales report profit row.

