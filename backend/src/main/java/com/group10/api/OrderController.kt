package com.group10.api


import com.group10.Discount
import com.group10.MenuItem
import com.group10.ServerModel
import org.springframework.boot.autoconfigure.SpringBootApplication
import org.springframework.http.ResponseEntity
import org.springframework.web.bind.annotation.*
import java.sql.SQLException


data class MenuItemSummaryDto(
    val id: Int,
    val name: String
)
data class DiscountSummaryDto(
    val id: Int,
    val name: String,
    val type: String,
    val value: Double
)


@SpringBootApplication
class OrderController {

    private val model = ServerModel()



    //Discounts
    @PutMapping("/orders/discounts")
fun setDiscount(@RequestBody discount: Discount?) {
    discount?.let{ model.setDiscount(discount) }
}

    @GetMapping("/orders/discounts")
    fun getDiscounts(): ResponseEntity<List<DiscountSummaryDto>?> {
        val discounts = model.discounts.map { discount ->
            DiscountSummaryDto(discount.id,discount.name,discount.type,discount.value)
        }
        return ResponseEntity.ok(discounts)
    }
    @DeleteMapping("/orders/discounts")
    fun removeDiscount() {
        model.removeDiscount()
    }


    @PutMapping("/orders/bundles/{bundleId}/bundle-types")
fun changeMealType(@PathVariable("bundleId") bundleId: Int,@RequestBody mealType: String) {

    model.getMeal(bundleId).setType(mealType)
}

    @GetMapping("/orders/{itemType}")
    fun getMenuItems(@PathVariable itemType: String): ResponseEntity<List<MenuItemSummaryDto>> {
        //currentItemType = itemType

        val items: ArrayList<MenuItem> =  model.getMenuItems(itemType)
        val menuItems =  items.map{ item->
            MenuItemSummaryDto(id = item.id, name = item.name) //Maybe add other menu item attributes
        }
    return ResponseEntity.ok(menuItems)

}

   // @PutMapping("/orders/bundles/{bundleId}/{mealNumber}")
   // fun selectMeal(@PathVariable bundleId: Int,@PathVariable mealNumber: Int) {
   //     //currentMeal = mealNumber
   //     val meal = model.getMeal(bundleId)
//
   //     //mealType = meal.type
   // }

    @PostMapping("/orders/bundles")
    fun addMeal(@RequestBody bundleType: String?) {
        model.addMeal(bundleType ?: "Bowl")
        val newMealIndex = model.size() - 1
        //currentMeal = newMealIndex
    }

    @PostMapping("/orders")
    fun finalizeOrder() {
        try {
            model.finalizeOrder()

            model.deleteOrder()
            //currentMeal = -1
            //mealType = "Bowl"
            //currentItemType = "ENTREE"
            //selectedItem = null

        } catch (e: SQLException) {
            e.printStackTrace()
        }
    }

    @DeleteMapping("/orders/bundles/{bundleId}/{selectedItem")
    fun removeItem(@PathVariable bundleId: Int?, @PathVariable selectedItem: String?) {
        bundleId?.let {
            val typeAndName = model.getMeal(bundleId).findTypeAndName(selectedItem)
            val type = typeAndName.key
            val name = typeAndName.value
            if (type == "ENTREE") model.getMeal(bundleId).removeEntree(name)
            else if (type == "SIDE") model.getMeal(bundleId).removeSide(name)
            else if (type == "DRINK") model.getMeal(bundleId).removeDrink(name)
        }
    }


    @PostMapping("/orders/bundles/{bundleId}/{selectedItem}")
    fun addItem(@PathVariable bundleId: Int?, @PathVariable selectedItem: String?) {
        bundleId?.let{
            val meal = model.getMeal(bundleId)

            when (model.getMeal(bundleId).findTypeAndName(selectedItem).key) {
                ("ENTREE") -> meal.addEntree(selectedItem)
                ("SIDE") -> meal.addSide(selectedItem)
                ("DRINK") -> meal.addDrink(selectedItem)
            }
        }
    }

    @DeleteMapping("/orders/bundles/{bundleId}")
    fun removeMeal(@PathVariable bundleId: Int) {
        if (model.size() == 1) {
            model.removeMeal(0)

            //currentMeal = -1
            //selectedItem = null

            model.removeDiscount()
            return
        }

        model.removeMeal(bundleId)

        //if (currentMeal >= model.size()) {
        //    currentMeal = model.size() - 1
        //}
    }

    @PutMapping("/orders/bundles/{bundleId}/split-sides")
    fun toggleSplitSide(@PathVariable bundleId: Int) {
        model.getMeal(bundleId).toggleSplitSide()
    }

    //TODO: add endpoints that pertain to bundle and meal validity, etc

}
