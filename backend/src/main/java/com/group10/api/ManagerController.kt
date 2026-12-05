package com.group10.api

import com.group10.InventoryItem
import com.group10.ManagerModel
import com.group10.SaleRow
import com.group10.query.InventoryQuery
import org.springframework.http.ResponseEntity
import org.springframework.web.bind.annotation.*
import java.time.LocalDateTime
import java.util.ArrayList
import java.util.Locale
import java.util.Locale.getDefault

//add minute selecting if requested
data class SalesReportDTO(
    val startDate: LocalDateTime,
    val endDate: LocalDateTime,
    val itemId: Int)
data class XReportInputBody(
    val date: LocalDateTime,
    val itemId: Int)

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
            restockHelper(storageType)
            return ResponseEntity.ok(model.inventoryItems.toList())
        }
        catch(e: RuntimeException){
            return ResponseEntity.badRequest().body(null)
        }
    }



    private fun restockHelper(storageType: String) {
        when (storageType.lowercase(getDefault())) {
            "all" -> model.refreshInventory(InventoryQuery.LOWSTOCK)
            "pantry" -> model.refreshInventory(InventoryQuery.LOWSTOCK.sql  + " AND storage_type = 'Dry'")
            "freezer" -> model.refreshInventory(InventoryQuery.FROZEN.sql+ " AND storage_type = 'Frozen'" )
            "refrigerator" -> model.refreshInventory(InventoryQuery.REFRIGERATED.sql  + " AND storage_type = 'Refrigerated'")
            else -> throw RuntimeException("Unknown storage type: $storageType")
        }
    }


    //TODO: get mapping based on stock (low stock, pantry, freezer, fridge)

    //TODO: put/patch mappings based on: storage type, minimum restock, shelf life (days), current quantity

    //TODO: put endpoint based on item status (ie active/inactive)

    //TODO: put endpoint to change status of a menu item (category, price, premium upcharge)

    //TODO: get endpoint with order history
}