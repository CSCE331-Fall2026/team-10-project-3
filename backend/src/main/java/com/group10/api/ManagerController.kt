package com.group10.api

import com.group10.ManagerModel
import com.group10.SaleRow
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


}