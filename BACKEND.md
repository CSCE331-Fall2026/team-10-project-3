# Backend 
This file explains how to run the backend locally and summarizes what each endpoint does.

---
## How to Run:

Install Maven; then, from the root repo, run this in the terminal:
```shell
mvn clean spring-boot:run
```
For local running, use: `localhost:8081`.

---
## Endpoints

This section goes through what each endpoint does and how it works.

---

### **`/orders`**
**`POST`:** 

- **Description:** Pushes the order to the database.


**`DELETE`:** 

- **Description:** Deletes the entire order.

---
### **`/orders/complete`**
**`GET`:**

- **Description:** Gets completion status of order (does the order meet all requirements?).

- **Return Body:** Boolean [add proper body]

---

### **`/orders/price`**
**`GET`:**

- **Description:** Gets the total price of the order.

- **Return Body:** Double [add proper body]

---

### **`/orders/item/{itemName}`**
**`GET`:**
- **Path Variable:** The name of the menu item being returned.
- **Description:** Gets a specific menu item in the order.

- **Return Body:** MenuItemSummaryDto [add proper body]

---
### **`/orders/types/{itemType}`**
**`GET`:**

- **Path Variable:** The name of the menu item being returned.
- **Description:** Gets a list containing all menu items per type (where each item contains the item's id and name).

- **Return Body:** MenuItemSummaryDto [add proper body]

---

### **`/orders/discounts`**
**`GET`:**

- **Description:** Gets the current discount that the order has applied.

- **Return Body:** MenuItemSummaryDto [add proper body]

**`PUT`:**

- **Description:** Sets the discount for the order given a discount.
- **Request Body:** [add proper body]


**`DELETE`:**

- **Description:** Deletes the order's discount.

---

### **`/orders/bundles`**
**`POST`:**

- **Description:** Adds a bundle to the order.
- **Request Body:** [add proper body]


**`DELETE`:**

- **Description:** Deletes the entire order.

---

### **`/orders/bundles/number`**
**`GET`:**

- **Description:** Gets the number of bundles in the order.

- **Return Body:** Int [add proper body]

---
### **`/orders/bundles/{bundleId}`**
- **Path Variable:** The index assigned to the specific bundle.


**`DELETE`:**

- **Description:** Delete a specific bundle from the order.

---

### **`/orders/bundles/{bundleId}/price`**
- **Path Variable:** The index assigned to the specific bundle.

**`GET`:**

- **Description:** Gets the cost of a specific bundle.

- **Return Body:** Double [add proper body]

---
### **`/orders/bundles/{bundleId}/type`**
- **Path Variable:** The index assigned to the specific bundle.

**`GET`:**
- **Description:** Gets the type of a specific bundle (i.e. "Bowl", "Plate", "Bigger Plate").

- **Return Body:** String [add proper body]

**`PUT`:**
- **Description:** Changes the type of a bundle (i.e. "Bowl", "Plate", "Bigger Plate").
- **Request Body:** [add proper body]
---
### **`/orders/bundles/{bundleId}/complete`**
- **Path Variable:** The index assigned to the specific bundle.

**`GET`:**

- **Description:** Gets the status of completion of a bundle (is the bundle complete).

- **Return Body:** Boolean [add proper body]

---
### **`/orders/bundles/{bundleId}/split-sides`**
- **Path Variable:** The index assigned to the specific bundle.

**`GET`:**

- **Description:** Gets split side status of a bundle (does the bundle have split sides?).

- **Return Body:** Double [add proper body]

**`PUT`:**

- **Description:** Toggles the split side status of the bundle.

---
### **`/orders/bundles/{bundleId}/entrees`**
- **Path Variable:** The index assigned to the specific bundle.

**`GET`:**

- **Description:** Gets a list containing all entrees in bundle.


**`POST`:**

- **Description:** Adds an entree to the bundle.
- **Request Body:** [add proper body]

**`DELETE`:**

- **Description:** Removes an entree from the bundle.
- **Request Body:** [add proper body]

---
### **`/orders/bundles/{bundleId}/sides`**
- **Path Variable:** The index assigned to the specific bundle.

**`GET`:**

- **Description:** Gets a list containing all sides in bundle.


**`POST`:**

- **Description:** Adds a side to the bundle.
- **Request Body:** [add proper body]

**`DELETE`:**

- **Description:** Removes a side from the bundle.
- **Request Body:** [add proper body]

---

### **`/orders/bundles/{bundleId}/drinks`**
- **Path Variable:** The index assigned to the specific bundle.

**`GET`:**

- **Description:** Gets a list containing all drinks in bundle.


**`POST`:**

- **Description:** Adds a drink to the bundle.
- **Request Body:** [add proper body]

**`DELETE`:**

- **Description:** Removes a drink from the bundle.
- **Request Body:** [add proper body]

---
### **`/orders/bundles/{bundleId}/{selectedItem}`** 
_These are legacy endpoints that are likely to be deleted, unless requested otherwise._
- **Path Variable:** The index assigned to the specific bundle.
- **Path Variable:** The name of the selected item.


**`POST`:**

- **Description:** Adds an item to the bundle, given its name.


**`DELETE`:**

- **Description:** Deletes an item from the bundle, given its name.

---