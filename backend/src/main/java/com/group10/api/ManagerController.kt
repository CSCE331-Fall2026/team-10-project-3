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
val model: ManagerModel = ManagerModel()

@RestController
@RequestMapping("/managers")
class ManageController {

    @GetMapping("/views/sales")
    fun getSalesReport(salesReportDTO : SalesReportDTO): ResponseEntity<List<LocalDateTime?>?> {
        val sales: ArrayList<LocalDateTime?>? = model.getMenuItemSalesOverTime(salesReportDTO.startDate.toLocalDate(),salesReportDTO.endDate.toLocalDate(),salesReportDTO.startDate.hour,salesReportDTO.startDate.minute,salesReportDTO.endDate.hour,salesReportDTO.endDate.minute, salesReportDTO.itemId)
        return ResponseEntity.ok((sales?.toList())) ?: ResponseEntity.badRequest().body(null)
    }
}