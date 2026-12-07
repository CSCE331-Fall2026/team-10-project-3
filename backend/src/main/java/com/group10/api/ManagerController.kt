package com.group10.api

import com.group10.Customer
import com.group10.CustomerOrder
import com.group10.InventoryItem
import com.group10.ManagerModel
import com.group10.MenuItem
import com.group10.SaleRow
import com.group10.query.InventoryQuery
import org.springframework.http.ResponseEntity
import org.springframework.web.bind.annotation.*
import java.time.LocalDate
import java.time.LocalDateTime
import java.util.ArrayList

/** Carries the menu fields that a manager can update. */
data class MenuItemDTO(
    val category: String? = null,
    val price: Double? = null,
    val premiumUpcharge: Double? = null,
    val active: Boolean? = null,
)


/** Carries the stock and storage fields that a manager can update. */
data class InventoryItemDTO(
    val currentQuantity: Double? = null,
    val minimumRestock: Double? = null,
    val storageType: String? = null,
    val shelfLifetime: Int? = null
)


/** Carries optional account fields for a customer update. */
data class CustomerInputDTO(
    val email: String? = null,
    val role: String? = null,
    val rewardScore: Int? = null
)


val model: ManagerModel = ManagerModel()


/** Exposes manager endpoints for stock, menu, customer, and sales data. */
@RestController
@RequestMapping("/managers")
class ManageController {
    /** Returns the sale times for the requested menu item during today’s operating hours. */
    @GetMapping("/reports/x/{itemId}")
    fun getXReport(@PathVariable itemId: Int): ResponseEntity<List<LocalDateTime?>?> {
        val currentDate = LocalDateTime.now().toLocalDate()
        val sales: ArrayList<LocalDateTime?>? = model.getMenuItemSalesOverTime(currentDate, currentDate, 9, 0, 21, 0, itemId)
        return ResponseEntity.ok((sales?.toList())) ?: ResponseEntity.badRequest().body(null)
    }

    /** Returns menu item sales for the requested date and time range. */
    @GetMapping("/reports/sales")
    fun getSalesReport(
        @RequestParam startDate: LocalDateTime,
        @RequestParam endDate: LocalDateTime
    ): ResponseEntity<List<SaleRow?>?> {
        if (startDate.isAfter(endDate)) {
            return ResponseEntity.badRequest().body(null)
        }

        val sales = model.getMenuItemSales(
            startDate.toLocalDate(),
            endDate.toLocalDate(),
            startDate.hour,
            startDate.minute,
            endDate.hour,
            endDate.minute
        )
        return ResponseEntity.ok(sales.toList())
    }

    /** Returns low-stock inventory for the requested storage category. */
    @GetMapping("/reports/restock/{storage_type}")
    fun getRestockReport(@PathVariable("storage_type") storageType: String): ResponseEntity<List<InventoryItem?>?> {
        try {
            queryHelper(storageType, true)
            return ResponseEntity.ok(model.inventoryItems.toList())
        } catch (e: RuntimeException) {
            return ResponseEntity.badRequest().body(null)
        }
    }


    /** Returns the daily usage of ingredients in the requested storage category. */
    @GetMapping("/reports/usage/{storage_type}")
    fun getUsageInformation(
        @PathVariable("storage_type") storageType: String,
        @RequestParam startDate: LocalDateTime,
        @RequestParam endDate: LocalDateTime
    ): ResponseEntity<Map<LocalDate, Map<String, Double>>?> {
        val start = startDate.toLocalDate()
        val end = endDate.toLocalDate()

        if (start.isAfter(end)) {
            return ResponseEntity.badRequest().body(null)
        }

        return try {
            val usage = model.getInventoryUsageOverRange(start, end)

            queryHelper(storageType, lowStock = false)
            val allowedNames = model.inventoryItems.mapTo(mutableSetOf()) { it.name }

            val filteredUsage = usage.mapNotNull { (date, itemUsage) ->
                val matchingItems = itemUsage.filterKeys { it in allowedNames }
                if (matchingItems.isEmpty()) null else date to matchingItems
            }.toMap()

            ResponseEntity.ok(filteredUsage)
        } catch (e: IllegalArgumentException) {
            ResponseEntity.badRequest().body(null)
        }
    }


    /** Returns inventory for the selected storage category and stock filter. */
    @GetMapping("/inventory")
    fun inventoryQuery(@RequestParam storageType: String, @RequestParam(defaultValue = "false") lowStock: Boolean): ResponseEntity<List<InventoryItem?>?> {
        try {
            queryHelper(storageType, lowStock)
            return ResponseEntity.ok(model.inventoryItems.toList())
        } catch (e: Exception) {
            return ResponseEntity.badRequest().body(null)
        }
    }

    /**
     * Refreshes the inventory cache using the selected storage category and stock filter.
     *
     * @param storageType the storage category to query
     * @param lowStock whether to load only items that need restocking
     */
    private fun queryHelper(storageType: String, lowStock: Boolean) {
        var query = ""
        // Match the low-stock query with a storage category when one is selected.
        if (lowStock) {
            query = InventoryQuery.LOWSTOCK.sql
            query += when (storageType.lowercase()) {
                "all" -> ""
                "pantry" -> "AND storage_type = 'Dry'"
                "freezer" -> "AND storage_type = 'Frozen'"
                "refrigerator" -> "AND storage_type = 'Refrigerated'"
                else -> throw IllegalArgumentException("Unknown storage type: $storageType")
            }
        } else {
            query = when (storageType.lowercase()) {
                "all" -> InventoryQuery.ALL.sql
                "pantry" -> InventoryQuery.DRY.sql
                "freezer" -> InventoryQuery.FROZEN.sql
                "refrigerator" -> InventoryQuery.REFRIGERATED.sql
                else -> throw IllegalArgumentException("Unknown storage type: $storageType")
            }
        }
        model.refreshInventory(query)
    }

    /** Refreshes and returns the manager’s menu item list. */
    @GetMapping("/menu")
    fun getMenuItems(): ResponseEntity<List<MenuItem>?> {
        model.refreshMenuItems("SELECT * FROM menu_item")
        return ResponseEntity.ok(model.menuItems.toList())
    }

    /** Refreshes and returns the stored customer orders. */
    @GetMapping("/orders/customer")
    fun getCustomerOrders(): ResponseEntity<List<CustomerOrder?>?> {
        model.refreshCustomerOrders()
        val customerOrders = model.customerOrders
        return customerOrders?.let {
            ResponseEntity.ok(model.customerOrders.toList())
        } ?: ResponseEntity.badRequest().body(null)
    }


    /** Updates the supplied inventory fields for the named item. */
    @PatchMapping("/inventory/{inventory_item_name}")
    fun updateInventoryItem(@PathVariable("inventory_item_name") itemName: String, @RequestBody inventoryItem: InventoryItemDTO) {
        inventoryItem.storageType?.let {
            model.updateInventoryItem(itemName, "storage_type", inventoryItem.storageType)
        }
        inventoryItem.shelfLifetime?.let {
            model.updateInventoryItem(itemName, "shelf_life_days", inventoryItem.shelfLifetime.toString())
        }
        inventoryItem.minimumRestock?.let {
            model.updateInventoryItem(itemName, "minimum_restock", inventoryItem.minimumRestock.toString())
        }

        inventoryItem.currentQuantity?.let {
            model.updateInventoryItem(itemName, "current_quantity", inventoryItem.currentQuantity.toString())
        }
    }

    /** Updates the supplied menu fields for the named item. */
    @PatchMapping("/menu/{menu_item_name}")
    fun updateMenuItem(@PathVariable("menu_item_name") itemName: String, @RequestBody menuItem: MenuItemDTO) {
        menuItem.category?.let {
            model.updateMenuItem(itemName, "category", menuItem.category)
        }
        menuItem.premiumUpcharge?.let {
            model.updateMenuItem(itemName, "premium_upcharge", menuItem.premiumUpcharge.toString())
        }
        menuItem.price?.let {
            model.updateMenuItem(itemName, "price", menuItem.price.toString())
        }
        menuItem.active?.let {
            model.updateMenuItem(itemName, "status", if (it) "ACTIVE" else "INACTIVE")
        }
    }

    /** Updates the supplied account fields for the customer identified by email. */
    @PatchMapping("/users/{userEmail}")
    fun updateCustomerInformation(@PathVariable("userEmail") userEmail: String, @RequestBody customer: CustomerInputDTO) {
        customer.role?.let {
            model.updateCustomer(userEmail, "role", customer.role)
        }
        customer.rewardScore?.let {
            model.updateCustomer(userEmail, "reward_score", customer.rewardScore.toString())
        }
        customer.email?.let {
            model.updateCustomer(userEmail, "email", customer.email)
        }
    }

    /** Returns the list of customer accounts. */
    @GetMapping("/users")
    fun getCustomers(): ResponseEntity<List<Customer?>?> = ResponseEntity.ok(model.loadCustomers())
}
