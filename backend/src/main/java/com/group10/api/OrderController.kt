package com.group10.api


import com.group10.Customer
import com.group10.Discount
import com.group10.MenuItem
import com.group10.ServerModel
import org.springframework.http.ResponseEntity
import org.springframework.web.bind.annotation.*
import java.sql.SQLException
import java.util.Locale.getDefault

/** Describes a menu item returned by the ordering API. */
data class MenuItemSummaryDto(
    val id: Int,
    val name: String,
    val status: String,
    val upcharge: Double,
    val price: Double? = null
)


/** Carries the requested order bundle type. */
data class Type(val type: String? = null)


/** Summarizes the current order, including its price, completion status, and bundle identifiers. */
data class Order(val complete: Boolean, val price: Double, val size: Int, val nextId: Int, val bundleIds: List<Int>)


/** Handles order bundles, the menu catalog, checkout, and customer rewards. */
@RestController
@RequestMapping("/orders")
class OrderController {
    private val model = ServerModel()


    /**
     * Confirms the order API is running.
     */
    @GetMapping("/health")
    fun whitePage(): ResponseEntity<String> = ResponseEntity.ok("The backend is working")

    // Discounts
    /**
     * Sets the discount for the order given a discount
     *
     * @param discount the discount to apply
     */
    @PutMapping("/discounts")
    fun setDiscount(@RequestBody discount: Discount) {
        model.setDiscount(discount)
    }

    /**
     * Gets the current discount that the order has applied
     */
    @GetMapping("/discounts")
    fun getDiscounts(): ResponseEntity<Discount?> = ResponseEntity.ok(model.selectedDiscount)

    /**
     * Deletes the order's discount
     */
    @DeleteMapping("/discounts")
    fun removeDiscount() {
        model.removeDiscount()
    }

    /**
     * Gets all available discounts
     */
    @GetMapping("/discounts/load")
    fun loadDiscounts(): ResponseEntity<List<Discount>?> = ResponseEntity.ok(model.discounts)


    /**
     * Adds a bundle to the order
     *
     * @param request the requested bundle type, defaulting to Bowl when omitted
     */
    @PostMapping("/bundles")
    fun addMeal(@RequestBody(required = false) request: Type?): ResponseEntity<Int> {
        val bundleType: String = request?.type ?: "Bowl"
        model.addMeal(bundleType)
        return ResponseEntity.ok(model.maxIndex - 1)
    }


    /**
     * Gets the cost of a specific bundle
     */
    @GetMapping("/bundles/{bundleId}/price")
    fun getMealPrice(@PathVariable("bundleId") bundleId: Int): ResponseEntity<Double> =
        ResponseEntity.ok(model.calculatePrice(model.getMeal(bundleId)))


    /**
     * Gets the type of a specific bundle (i.e. "Bowl", "Plate", "Bigger Plate")
     */
    @GetMapping("/bundles/{bundleId}/type")
    fun getMealType(@PathVariable("bundleId") bundleId: Int): ResponseEntity<String> =
        ResponseEntity.ok(model.getMeal(bundleId).type)

    /**
     * Gets the status of completion of a bundle (is the bundle complete)
     */
    @GetMapping("/bundles/{bundleId}/complete")
    fun isMealComplete(@PathVariable("bundleId") bundleId: Int): ResponseEntity<Boolean> =
        ResponseEntity.ok(model.getMeal(bundleId).completeOrder())

    /**
     * Gets split side status of a bundle (does the bundle have split sides?)
     */
    @GetMapping("/bundles/{bundleId}/split-sides")
    fun isSplitSide(@PathVariable("bundleId") bundleId: Int): ResponseEntity<Boolean> =
        ResponseEntity.ok(model.getMeal(bundleId).isSplitSide)


    /**
     * Changes the type of a bundle (i.e. "Bowl", "Plate", "Bigger Plate")
     *
     * @param request the new bundle type
     */
    @PutMapping("/bundles/{bundleId}/type")
    fun changeMealType(@PathVariable("bundleId") bundleId: Int, @RequestBody request: Type) {
        model.getMeal(bundleId).setType(request.type)
    }

    /**
     * Toggles the split side status of the bundle
     */
    @PutMapping("/bundles/{bundleId}/split-sides")
    fun toggleSplitSide(@PathVariable("bundleId") bundleId: Int) {
        model.getMeal(bundleId).toggleSplitSide()
    }

    /**
     * Delete a specific bundle from the order
     */
    @DeleteMapping("/bundles/{bundleId}")
    fun removeMeal(@PathVariable("bundleId") bundleId: Int) {
        if (model.maxIndex == 1) {
            model.removeMeal(0)

            model.removeDiscount() // Clear the discount when the final bundle is removed.
            return
        }

        model.removeMeal(bundleId)
    }

    // Meal Items

    /**
     * Gets a list containing all entrees in bundle
     */
    @GetMapping("/bundles/{bundleId}/entrees")
    fun getMealEntrees(@PathVariable("bundleId") bundleId: Int): ResponseEntity<List<String>> =
        ResponseEntity.ok(model.getMeal(bundleId).entrees.toList())

    /**
     * Gets a list containing all sides in bundle
     */
    @GetMapping("/bundles/{bundleId}/sides")
    fun getMealSides(@PathVariable("bundleId") bundleId: Int): ResponseEntity<List<String>> =
        ResponseEntity.ok(model.getMeal(bundleId).sides.toList())

    /**
     * Gets a list containing all drinks in bundle
     */
    @GetMapping("/bundles/{bundleId}/drinks")
    fun getMealDrinks(@PathVariable("bundleId") bundleId: Int): ResponseEntity<List<String>> =
        ResponseEntity.ok(model.getMeal(bundleId).drinks.toList())


    /**
     * Gets a boolean denoting whether the entrees have reached or exceeded their upper limit
     */
    @GetMapping("/bundles/{bundleId}/entrees/complete")
    fun completeEntrees(@PathVariable("bundleId") bundleId: Int): ResponseEntity<Boolean> =
        ResponseEntity.ok(model.getMeal(bundleId).fullEntrees())

    /**
     * Gets a boolean denoting whether the sides have reached or exceeded their upper limit
     */
    @GetMapping("/bundles/{bundleId}/sides/complete")
    fun completeSides(@PathVariable("bundleId") bundleId: Int): ResponseEntity<Boolean> =
        ResponseEntity.ok(model.getMeal(bundleId).fullSides())

    /**
     * Adds an entree to the bundle
     */
    @PostMapping("/bundles/{bundleId}/entrees")
    fun addMealEntree(@PathVariable("bundleId") bundleId: Int, @RequestBody request: MenuItemSummaryDto) {
        model.getMeal(bundleId).addEntree(request.name)
    }

    /**
     * Adds a side to the bundle
     */
    @PostMapping("/bundles/{bundleId}/sides")
    fun addMealSide(@PathVariable("bundleId") bundleId: Int, @RequestBody request: MenuItemSummaryDto) {
        model.getMeal(bundleId).addSide(request.name)
    }

    /**
     * Adds a drink to the bundle
     */
    @PostMapping("/bundles/{bundleId}/drinks")
    fun addMealDrink(@PathVariable("bundleId") bundleId: Int, @RequestBody request: MenuItemSummaryDto) {
        model.getMeal(bundleId).addDrink(request.name)
    }


    /**
     * Removes an entree from the bundle
     */
    @DeleteMapping("/bundles/{bundleId}/entrees")
    fun deleteMealEntree(@PathVariable("bundleId") bundleId: Int, @RequestBody request: MenuItemSummaryDto) {
        model.getMeal(bundleId).removeEntree(request.name)
    }

    /**
     * Removes a side from the bundle
     */
    @DeleteMapping("/bundles/{bundleId}/sides")
    fun deleteMealSide(@PathVariable("bundleId") bundleId: Int, @RequestBody request: MenuItemSummaryDto) {
        model.getMeal(bundleId).removeSide(request.name)
    }

    /**
     * Removes a drink from the bundle
     */
    @DeleteMapping("/bundles/{bundleId}/drinks")
    fun deleteMealDrink(@PathVariable("bundleId") bundleId: Int, @RequestBody request: MenuItemSummaryDto) {
        model.getMeal(bundleId).removeDrink(request.name)
    }

    // Menu Items
    /** Returns a nonnegative base price, using null for prices below zero. */
    fun getPrice(price: Double): Double? =
        if (price >= 0.0) price else null

    /**
     * Gets a list containing all menu items per type (where each item contains the item's id and name)
     */
    @GetMapping("/load/{itemType}")
    fun getMenuItems(@PathVariable("itemType") itemType: String?): ResponseEntity<List<MenuItemSummaryDto>> {
        val items: ArrayList<MenuItem> = model.getMenuItems(itemType?.uppercase(getDefault()))
        val menuItems = items.map { item->
            MenuItemSummaryDto(id = item.id, name = item.name, item.status, item.premiumUpcharge, getPrice(item.price))
        }
        return ResponseEntity.ok(menuItems)
    }

    /**
     * Gets a specific menu item in the order
     */
    @GetMapping("/items/{itemName}")
    fun getMenuItem(@PathVariable("itemName") itemName: String): ResponseEntity<MenuItemSummaryDto?> {
        val item: MenuItem = model.getMenuItem(itemName)
        val itemDto = MenuItemSummaryDto(id = item.id, name = item.name, item.status, item.premiumUpcharge, getPrice(item.price))

        return ResponseEntity.ok(itemDto)
    }

    // TODO: Test this legacy endpoint if it remains in use.
    /**
     * Deletes an item from the bundle, given its name
     */
    @DeleteMapping("/bundles/{bundleId}/{selectedItem}")
    fun removeItem(@PathVariable("bundleId") bundleId: Int?, @PathVariable("selectedItem") selectedItem: String?) {
        bundleId?.let {
            val typeAndName = model.getMeal(bundleId).findTypeAndName(selectedItem)
            val type = typeAndName.key
            val name = typeAndName.value
            if (type == "ENTREE") model.getMeal(bundleId).removeEntree(name)
            else if (type == "SIDE") model.getMeal(bundleId).removeSide(name)
            else if (type == "DRINK") model.getMeal(bundleId).removeDrink(name)
        }
    }

    // TODO: Test this legacy endpoint if it remains in use.
    /**
     * Adds an item to the bundle, given its name
     */
    @PostMapping("/bundles/{bundleId}/{selectedItem}")
    fun addItem(@PathVariable("bundleId") bundleId: Int?, @PathVariable("selectedItem") selectedItem: String?) {
        bundleId?.let {
            val meal = model.getMeal(bundleId)

            when (model.getMeal(bundleId).findTypeAndName(selectedItem).key) {
                ("ENTREE") -> meal.addEntree(selectedItem)
                ("SIDE") -> meal.addSide(selectedItem)
                ("DRINK") -> meal.addDrink(selectedItem)
            }
        }
    }

    // Order
    /**
     * Gets completion status (does the order meet all requirements?), the number of bundles, the total price of the order, and a list containing each bundle id
     */
    @GetMapping("")
    fun getOrderInformation(): ResponseEntity<Order> =
        ResponseEntity.ok(Order(model.isOrderComplete, model.total, model.size(), model.maxIndex, model.mealIds.toList()))

    /**
     * Deletes the entire order
     */
    @DeleteMapping("")
    fun deleteOrder() {
        model.deleteOrder()
    }

    /**
     * Pushes the order to the database
     */
    @PostMapping("")
    fun finalizeOrder(): ResponseEntity<out Any?>? {
        try {
            model.finalizeOrder()
            deleteOrder()
            return ResponseEntity.ok().build()

        } catch (e: SQLException) {
            return ResponseEntity.status(500).body(e.message)
        }
    }

    /** Returns the reward balance for the customer identified by email. */
    @GetMapping("/users/{userEmail}/rewards")
    fun getCustomerScore(@PathVariable("userEmail") userEmail: String): ResponseEntity<Int> {
        return try {
            ResponseEntity.ok(model.getCustomerRewardScore(userEmail))
        } catch (e: Exception) {
            ResponseEntity.badRequest().body(null)
        }
    }

    /** Sets the current order customer using their email address. */
    @PutMapping("/users/{userEmail}")
    fun login(@PathVariable("userEmail") userEmail: String) {
        model.setCustomer(userEmail);
    }

    /** Applies the requested discount and redeems points when the customer is eligible. */
    @PatchMapping("/users/{userEmail}/rewards")
    fun redeemReward(@PathVariable("userEmail") userEmail: String, @RequestBody discount: Discount): ResponseEntity<Void> {
        model.setCustomer(userEmail)
        if (model.customer.rewardScore < 2000) {
            return ResponseEntity.status(409).build()
        }
        setDiscount(discount)
        model.redeemReward()
        return ResponseEntity.noContent().build()
    }

    /** Loads the customer identified by email and returns their account details. */
    @GetMapping("/users/{userEmail}")
    fun getCustomer(@PathVariable("userEmail") userEmail: String): ResponseEntity<Customer?> {
        model.setCustomer(userEmail)
        return ResponseEntity.ok(model.customer)
    }
}
