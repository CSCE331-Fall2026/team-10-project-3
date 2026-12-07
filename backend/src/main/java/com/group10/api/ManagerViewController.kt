package com.group10.api

import com.group10.ManagerViewModel
import org.slf4j.LoggerFactory
import org.springframework.format.annotation.DateTimeFormat
import org.springframework.http.ResponseEntity
import org.springframework.web.bind.annotation.GetMapping
import org.springframework.web.bind.annotation.PathVariable
import org.springframework.web.bind.annotation.PutMapping
import org.springframework.web.bind.annotation.RequestBody
import org.springframework.web.bind.annotation.RequestMapping
import org.springframework.web.bind.annotation.RequestParam
import org.springframework.web.bind.annotation.RestController
import java.sql.SQLException
import java.time.LocalDate
import java.time.LocalDateTime
import java.time.ZoneId

/** Fields a manager can change on an inventory item; any field left out stays the same. */
data class InventoryEditBody(
    val currentQuantity: Double? = null,
    val minimumRestock: Double? = null,
    val storageType: String? = null,
    val shelfLifetime: Int? = null,
)


/** Fields a manager can change on a menu item; any field left out stays the same. */
data class MenuEditBody(
    val category: String? = null,
    val price: Double? = null,
    val premiumUpcharge: Double? = null,
    val active: Boolean? = null,
)

private val STORE_ZONE: ZoneId = ZoneId.of("America/Chicago")
private val STORAGE_TYPES = listOf("Dry", "Frozen", "Refrigerated")
private val CATEGORIES = listOf("APPETIZER", "DRINK", "ENTREE", "SIDE")
private val PAGE_SIZES = listOf(10, 25, 50)


/**
 * Endpoints for the Project 3 manager web view (validated edits, revenue reports, order history).
 * The menu list (GET /managers/menu) lives in ManagerController.kt.
 *
 * Lives beside ManagerController.kt under /managers; every path and method here is new, so the two never clash.
 * Bad input returns 400 and an unknown item returns 404, each with {"error": "one clear sentence"}.
 *
 * @author Aishwarya Paryani
 */
@RestController
@RequestMapping("/managers")
class ManagerViewController {
    private val viewModel = ManagerViewModel()
    private val logger = LoggerFactory.getLogger(ManagerViewController:: class.java)

    /** Validates and saves changes to one inventory item. */
    @PutMapping("/inventory/{name}")
    fun editInventoryItem(@PathVariable name: String, @RequestBody body: InventoryEditBody): ResponseEntity<Any> {
        val storageType = body.storageType?.let { input ->
            STORAGE_TYPES.firstOrNull { it.equals(input.trim(), ignoreCase = true) }
                ?: return badRequest("Storage type must be Dry, Frozen, or Refrigerated.")
        }

        if (!isValidAmount(body.currentQuantity)) {
            return badRequest("Current quantity must be a number 0 or greater.")
        }

        if (!isValidAmount(body.minimumRestock)) {
            return badRequest("Restock level must be a number 0 or greater.")
        }

        if (body.shelfLifetime != null && body.shelfLifetime < 1) {
            return badRequest("Shelf life must be a whole number of days, 1 or more.")
        }

        return runQuery {
            val changed = viewModel.updateInventoryItem(
                name, body.currentQuantity, body.minimumRestock, storageType, body.shelfLifetime,
            )

            if (changed == 0) notFound("No inventory item named $name.") else ResponseEntity.noContent().build<Any>()
        }
    }

    /** Validates and saves changes to one menu item. Price can be edited for every item. */
    @PutMapping("/menu/{name}")
    fun editMenuItem(@PathVariable name: String, @RequestBody body: MenuEditBody): ResponseEntity<Any> {
        val category = body.category?.let { input ->
            CATEGORIES.firstOrNull { it.equals(input.trim(), ignoreCase = true) }
                ?: return badRequest("Category must be APPETIZER, DRINK, ENTREE, or SIDE.")
        }

        if (!isValidAmount(body.price)) {
            return badRequest("Price must be a number 0 or greater.")
        }

        if (!isValidAmount(body.premiumUpcharge)) {
            return badRequest("Premium upcharge must be a number 0 or greater.")
        }

        val status = body.active?.let { if (it) "ACTIVE" else "INACTIVE" }

        return runQuery {
            val changed = viewModel.updateMenuItem(name, category, body.price, body.premiumUpcharge, status)

            if (changed == 0) notFound("No menu item named $name.") else ResponseEntity.noContent().build<Any>()
        }
    }

    /** Revenue per menu item between two date-times, highest first. */
    @GetMapping("/reports/revenue")
    fun getSalesRevenue(
        @RequestParam @DateTimeFormat(iso = DateTimeFormat.ISO.DATE_TIME) startDate: LocalDateTime,
        @RequestParam @DateTimeFormat(iso = DateTimeFormat.ISO.DATE_TIME) endDate: LocalDateTime,
    ): ResponseEntity<Any> {
        if (startDate.isAfter(endDate)) {
            return badRequest("The start must be before the end.")
        }

        return runQuery { ResponseEntity.ok<Any>(viewModel.getSalesRevenue(startDate, endDate)) }
    }

    /** X-Report: revenue before tax for each of today's 24 hours, all items. */
    @GetMapping("/reports/x")
    fun getXReport(): ResponseEntity<Any> = runQuery {
        ResponseEntity.ok<Any>(viewModel.getHourlyRevenue(LocalDate.now(STORE_ZONE)))
    }

    /** One page of order history, newest first, filtered by dates, order id, and menu item. */
    @GetMapping("/orders")
    fun getOrders(
        @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) start: LocalDate?,
        @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) end: LocalDate?,
        @RequestParam(required = false) orderId: Int?,
        @RequestParam(required = false) itemId: Int?,
        @RequestParam(defaultValue = "0") page: Int,
        @RequestParam(defaultValue = "10") size: Int,
    ): ResponseEntity<Any> {
        val today = LocalDate.now(STORE_ZONE)
        val from = start ?: today
        val to = end ?: today

        if (from.isAfter(to)) {
            return badRequest("The start date must be on or before the end date.")
        }

        if (size !in PAGE_SIZES) {
            return badRequest("Rows per page must be 10, 25, or 50.")
        }

        if (page < 0) {
            return badRequest("Page must be 0 or greater.")
        }

        return runQuery { ResponseEntity.ok<Any>(viewModel.getOrders(from, to, orderId, itemId, page, size)) }
    }

    /** The bundles and items in one order. */
    @GetMapping("/orders/{id}/items")
    fun getOrderItems(@PathVariable id: Int): ResponseEntity<Any> = runQuery {
        if (!viewModel.orderExists(id)) notFound("No order with id $id.") else ResponseEntity.ok<Any>(viewModel.getOrderItems(id))
    }

    /**
     * Runs a database call; on failure, logs the cause on the server and returns a 500 with a readable message.
     *
     * @param query the database work to run
     * @return the query's response, or a 500 response
     */
    private fun runQuery(query: () -> ResponseEntity<Any>): ResponseEntity<Any> =
        try {
            query()
        } catch (exception: SQLException) {
            logger.error("Manager view database query failed", exception)
            ResponseEntity.status(500).body<Any>(mapOf("error" to "The database couldn't complete that request."))
        }

    /** True when the value is missing or a real number 0 or greater. */
    private fun isValidAmount(value: Double?): Boolean = value == null || (value.isFinite() && value >= 0)

    /** Builds a 400 response with one clear sentence. */
    private fun badRequest(message: String): ResponseEntity<Any> = ResponseEntity.badRequest().body<Any>(mapOf("error" to message))

    /** Builds a 404 response with one clear sentence. */
    private fun notFound(message: String): ResponseEntity<Any> = ResponseEntity.status(404).body<Any>(mapOf("error" to message))
}
