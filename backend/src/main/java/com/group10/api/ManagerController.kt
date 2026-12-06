package com.group10.api

import com.group10.Customer
import com.group10.CustomerOrder
import com.group10.InventoryItem
import com.group10.ManagerModel
import com.group10.SaleRow
import com.group10.query.InventoryQuery
import org.springframework.http.ResponseEntity
import org.springframework.web.bind.annotation.*
import java.time.LocalDateTime
import java.util.ArrayList

//add minute selecting if requested
data class SalesReportDTO(
    val startDate: LocalDateTime,
    val endDate: LocalDateTime,
    val itemId: Int)
data class XReportInputBody(
    val date: LocalDateTime,
    val itemId: Int)
data class MenuItemDTO(
    val category: String? = null,
    val price: Double? = null,
    val premiumUpcharge : Double? = null,
    val active: Boolean? = null,
)
data class InventoryItemDTO(
    val currentQuantity: Double? = null,
    val minimumRestock: Double? = null,
    val storageType: String? = null,
    val shelfLifetime: Int? = null
)

data class CustomerInputDTO(
    val email: String? = null,
    val role: String? = null,
    val rewardScore: Int? = null
)

data class CustomerOutputDTO(
    val id: Int,
    val email: String,
    val role: String,
    val rewardScore: Int,
)

val model: ManagerModel = ManagerModel()

@RestController
@RequestMapping("/managers")
class ManageController {

    @GetMapping("/reports/x")
    fun getXReport(report : XReportInputBody): ResponseEntity<List<LocalDateTime?>?> {
        val sales: ArrayList<LocalDateTime?>? = model.getMenuItemSalesOverTime(report.date.toLocalDate(),report.date.toLocalDate(),0,0,9,59, report.itemId)
        return ResponseEntity.ok((sales?.toList())) ?: ResponseEntity.badRequest().body(null)
    }

    @GetMapping("/reports/sales")
    fun getSalesReport(salesReportDTO : SalesReportDTO): ResponseEntity<List<SaleRow?>?> {
        val sales: ArrayList<SaleRow?>? = model.getMenuItemSales(salesReportDTO.startDate.toLocalDate(),salesReportDTO.endDate.toLocalDate(),salesReportDTO.startDate.hour,salesReportDTO.startDate.minute,salesReportDTO.endDate.hour,salesReportDTO.endDate.minute)
        return ResponseEntity.ok((sales?.toList())) ?: ResponseEntity.badRequest().body(null)
    }

    // storage type can be "all", "pantry", "freeze", "refrigerator"
    @GetMapping("/reports/restock/{storage_type}")
    fun getRestockReport(@PathVariable("storage_type") storageType: String): ResponseEntity<List<InventoryItem?>?> {
        try{
            queryHelper(storageType, true)
            return ResponseEntity.ok(model.inventoryItems.toList())
        }
        catch(e: RuntimeException){
            return ResponseEntity.badRequest().body(null)
        }
    }


    @GetMapping("/reports/usage/{storage_type}")
    fun getUsageInformation(@PathVariable("storage_type") storageType: String, @RequestParam startDate: LocalDateTime, @RequestParam endDate: LocalDateTime): ResponseEntity<List<InventoryItem?>?> {
        try{
            queryHelper(storageType,false, startDate, endDate)
            return ResponseEntity.ok(model.inventoryItems.toList())
        }
        catch(e: Exception){
            return ResponseEntity.badRequest().body(null)
        }

    }

    // /items?storage=freezer&
    @GetMapping("/inventory")
    fun queryItems(@RequestParam storageType: String, @RequestParam(defaultValue = "false") lowStock: Boolean, @RequestParam startDate: LocalDateTime?, @RequestParam endDate: LocalDateTime?): ResponseEntity<List<InventoryItem?>?>{
        try {
            queryHelper(storageType, lowStock, startDate, endDate)
            return ResponseEntity.ok(model.inventoryItems.toList())
        }
        catch(e: Exception){
            return ResponseEntity.badRequest().body(null)
        }

    }
    private fun queryHelper(storageType: String, lowStock: Boolean, startDate: LocalDateTime? = null, endDate: LocalDateTime? = null) {
        if( (startDate == null) xor (endDate == null) || endDate?.isBefore(startDate) ?: false) {
            throw RuntimeException("Invalid date state")
        }

        var query = ""
        //low stock query
        if(lowStock) {
            query = InventoryQuery.LOWSTOCK.sql
            query += when (storageType.lowercase()) {
                "all" -> InventoryQuery.ALL.sql
                "pantry" -> InventoryQuery.DRY.sql
                "freezer" -> InventoryQuery.FROZEN.sql
                "refrigerator" -> InventoryQuery.REFRIGERATED.sql
                else -> throw IllegalArgumentException("Unknown storage type: $storageType")
            }
        }
        else {
            query = when (storageType.lowercase()) {
                "all" -> InventoryQuery.ALL.sql
                "pantry" -> InventoryQuery.DRY.sql
                "freezer" -> InventoryQuery.FROZEN.sql
                "refrigerator" -> InventoryQuery.REFRIGERATED.sql
                else -> throw IllegalArgumentException("Unknown storage type: $storageType")
            }
        }

        startDate?.let {
            query += "WHERE customer_order.ordered_at >= ${startDate.toLocalDate().atStartOfDay()} AND customer_order.ordered_at < ${endDate?.toLocalDate()?.atStartOfDay()}"
        }
        model.refreshInventory(query)
    }
    @GetMapping("orders/customer")
    fun getCustomerOrders(): ResponseEntity<List<CustomerOrder?>?> {
        model.refreshCustomerOrders()
        val customerOrders = model.customerOrders
        return customerOrders?.let{
            ResponseEntity.ok(model.customerOrders.toList())
        } ?: ResponseEntity.badRequest().body(null)

    }


    @PatchMapping("menu/{inventory_item_name}")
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

    @PatchMapping("inventory/{menu_item_name}")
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
            model.updateMenuItem(itemName, "status", if(it) "ACTIVE" else "INACTIVE")
        }

    }

    @PatchMapping("users/{userEmail}")
    fun updateCustomerInformation(@PathVariable("userEmail") userEmail: String, @RequestBody customer: CustomerInputDTO) {
        customer.email?.let {
            model.updateCustomer(userEmail, "email",customer.email)
        }
        customer.role?.let {
            model.updateCustomer(userEmail, "role",customer.role)
        }
        customer.rewardScore?.let {
            model.updateCustomer(userEmail, "reward_score", customer.rewardScore.toString())
        }
    }

    @GetMapping("users")
    fun getCustomers(): ResponseEntity<List<Customer?>?> = ResponseEntity.ok(model.loadCustomers())




    // DONE TODO: get mapping based on stock (low stock, pantry, freezer, fridge)

    //DONE TODO: put/patch mappings based on: storage type, minimum restock, shelf life (days), current quantity

    //DONE TODO: put endpoint based on item status (ie active/inactive)

    // DONE TODO: put endpoint to change status of a menu item (category, price, premium upcharge)

    // DONE TODO: get endpoint with order history

    // CANCELLED TODO: fix generation script

    // DONE TODO: add user type to schema
}