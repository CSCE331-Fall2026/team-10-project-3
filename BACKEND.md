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

### **`/orders/error`**
**`GET`:**

- **Description:** Error endpoint for testing if backend is running.

- **Return Body:** "Your backend is working"

---

### **`/orders`**
**`GET`:**

- **Description:** Gets completion status of order (does the order meet all requirements?).

- **Return Body:**
```json
{
  "complete" : Boolean,
  "price": Double
}
```

---

### **`/orders`**
**`GET`:**

- **Description:** Gets the total price of the order.

- **Return Body:** Double

---

### **`/orders/item/{itemName}`**
_**UNTESTED:** This is a legacy endpoint that is likely to be deleted unless requested otherwise._

**`GET`:**
- **Path Variable:** The name of the menu item being returned.
- **Description:** Gets a specific menu item in the order.

- **Return Body:**  
```json
{
  "id" : [int],
  "name": [name of item]
}
```
---
### **`/orders/types/{itemType}`**

**`GET`:**

- **Path Variable:** The name of the menu item being returned.
- **Description:** Gets a list containing all menu items per type (where each item contains the item's id and name).

- **Return Body:**  A list of items in this format:
```json
{
  "id" : [int],
  "name": [name of item]
}
```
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
- **Request Body:** This is not required. If there is no body, it will automatically be set to "Bowl"
```json
  {
  "type" : [order type (i.e. "Bowl","Plate", "Bigger Plate")]
  }
```

---

### **`/orders/bundles/number`**
**`GET`:**

- **Description:** Gets the number of bundles in the order.

- **Return Body:** Int 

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

- **Return Body:** Double

---
### **`/orders/bundles/{bundleId}/type`**
- **Path Variable:** The index assigned to the specific bundle.

**`GET`:**
- **Description:** Gets the type of a specific bundle (i.e. "Bowl", "Plate", "Bigger Plate").

- **Return Body:** String

**`PUT`:**
- **Description:** Changes the type of a bundle (i.e. "Bowl", "Plate", "Bigger Plate").
- **Request Body:**
```json 
{
  "type" : [order type (i.e. "Bowl","Plate", "Bigger Plate")]
}
```
---
### **`/orders/bundles/{bundleId}/complete`**
- **Path Variable:** The index assigned to the specific bundle.

**`GET`:**

- **Description:** Gets the status of completion of a bundle (is the bundle complete).

- **Return Body:** Boolean 

---
### **`/orders/bundles/{bundleId}/split-sides`**
- **Path Variable:** The index assigned to the specific bundle.

**`GET`:**

- **Description:** Gets split side status of a bundle (does the bundle have split sides?).

- **Return Body:** Double 

**`PUT`:**

- **Description:** Toggles the split side status of the bundle.

---
### **`/orders/bundles/{bundleId}/entrees`**
- **Path Variable:** The index assigned to the specific bundle.

**`GET`:**

- **Description:** Gets a list containing all entrees in bundle.
- **Return Body:** [String]


**`POST`:**

- **Description:** Adds an entree to the bundle.
- **Request Body:** Either can be excluded (as of now, only name is used).
```json 
{
  "id" : [int],
  "name": [name of item]
}
```

**`DELETE`:**

- **Description:** Removes an entree from the bundle.
- **Request Body:** Either can be excluded (as of now, only name is used).
```json 
{
  "id" : [int],
  "name": [name of item]
}
```

---

### **`/orders/bundles/{bundleId}/entrees/complete`**
- **Path Variable:** Gets a boolean denoting whether the entrees have reached or exceeded their upper limit.


**`GET`:**

- **Description:** Gets a list containing all entrees in bundle.
- **Return Body:** Boolean


---

### **`/orders/bundles/{bundleId}/sides`**
- **Path Variable:** The index assigned to the specific bundle.

**`GET`:**

- **Description:** Gets a list containing all sides in bundle.
- **Return Body:** [String]


**`POST`:**

- **Description:** Adds a side to the bundle.
- **Request Body:** 
- **Request Body:** Either can be excluded (as of now, only name is used).
```json 
{
  "id" : [int],
  "name": [name of item]
}
```
---
### **`/orders/bundles/{bundleId}/entrees/complete`**
- **Path Variable:** Gets a boolean denoting whether the sides have reached or exceeded their upper limit.


**`GET`:**

- **Description:** Gets a list containing all sides in bundle.
- **Return Body:** Boolean


---
**`DELETE`:**

- **Description:** Removes a side from the bundle.
- **Request Body:** Either can be excluded (as of now, only name is used).
```json
{
  "id" : [int],
  "name": [name of item]
}
```

---

### **`/orders/bundles/{bundleId}/drinks`**
- **Path Variable:** The index assigned to the specific bundle.

**`GET`:**

- **Description:** Gets a list containing all drinks in bundle.
- **Return Body:** [String]


**`POST`:**

- **Description:** Adds a drink to the bundle.
- **Request Body:** Either can be excluded (as of now, only name is used).
```json
{
  "id" : [int],
  "name": [name of item]
}
```

**`DELETE`:**

- **Description:** Removes a drink from the bundle.
- **Request Body:** Either can be excluded (as of now, only name is used).
```json
{
  "id" : [int],
  "name": [name of item]
}
```

---
### **`/orders/bundles/{bundleId}/{selectedItem}`** 
_**UNTESTED:** These are legacy endpoints that are likely to be deleted unless requested otherwise._
- **Path Variable:** The index assigned to the specific bundle.
- **Path Variable:** The name of the selected item.


**`POST`:**

- **Description:** Adds an item to the bundle, given its name.


**`DELETE`:**

- **Description:** Deletes an item from the bundle, given its name.

---