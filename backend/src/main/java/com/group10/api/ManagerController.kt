package com.group10.api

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

    @GetMapping("/reports/restock/{storage_type}")
    fun getRestockReport(@PathVariable("storage_type") storageType: String?): ResponseEntity<List<InventoryItem?>?> {
        storageType?.let {
            model.refreshInventory(InventoryQuery.LOWSTOCK.getSql() + (" AND storage_type = '${storageType.lowercase()}'"))
            return ResponseEntity.ok(model.inventoryItems.toList())
        }
        return ResponseEntity.badRequest().body(null)
    }
}