package com.group10.api


import com.group10.Discount
import com.group10.MenuItem
import com.group10.ServerModel
import org.apache.coyote.Response
import org.springframework.boot.autoconfigure.SpringBootApplication
import org.springframework.http.ResponseEntity
import org.springframework.web.bind.annotation.*
import java.sql.SQLException


data class MenuItemSummaryDto(
    val id: Int?,
    val name: String?
)

data class Type(val type: String)


@RestController
@RequestMapping("/orders")
class OrderController {

    private val model = ServerModel()




    @GetMapping("/error")
    fun whitePage(): ResponseEntity<String> {
        return ResponseEntity.ok("Your backend is working")
    }
    //Discounts
    @PutMapping("/discounts")
    fun setDiscount(@RequestBody discount: Discount) {
        model.setDiscount(discount)
    }

    @GetMapping("/discounts")
    fun getDiscounts(): ResponseEntity<List<Discount>?> {
        return ResponseEntity.ok(model.discounts)
    }
    @DeleteMapping("/discounts")
    fun removeDiscount() {
        model.removeDiscount()
    }

    //Meals/Bundles
    @GetMapping("/bundles/{bundleId}/price")
    fun getMealPrice(@PathVariable("bundleId") bundleId: Int) = model.calculatePrice(model.getMeal(bundleId))
    // maybe add @NotBlank

    @GetMapping("/bundles/number")
    fun numberOfBundles (): Int = model.size()

    @GetMapping("/bundles/{bundleId}/type")
    fun getMealType(@PathVariable("bundleId") bundleId: Int) : String = model.getMeal(bundleId).type


    //get
    @GetMapping("/bundles/{bundleId}/entrees")
    fun getMealEntrees(@PathVariable("bundleId") bundleId: Int): ResponseEntity<List<String>> {
        return ResponseEntity.ok(model.getMeal(bundleId).entrees.toList())
    }

    @GetMapping("/bundles/{bundleId}/sides")
    fun getMealSides(@PathVariable("bundleId") bundleId: Int): ResponseEntity<List<String>> {
        return ResponseEntity.ok(model.getMeal(bundleId).sides.toList())
    }

    @GetMapping("/bundles/drinks")
    fun getMealDrinks(@PathVariable("bundleId") bundleId: Int): ResponseEntity<List<String>> {
        return ResponseEntity.ok(model.getMeal(bundleId).drinks.toList())
    }

    //delete
    @DeleteMapping("/bundles/{bundleId}/entrees")
    fun deleteMealEntree(@PathVariable("bundleId") bundleId: Int, @RequestBody request : MenuItemSummaryDto) {
            model.getMeal(bundleId).removeEntree(request.name)
        }



    @DeleteMapping("/bundles/{bundleId}/sides")
    fun deleteMealSide(@PathVariable("bundleId") bundleId: Int, @RequestBody request : MenuItemSummaryDto) {
        model.getMeal(bundleId).removeSide(request.name)
    }

    @DeleteMapping("/bundles/drinks")
    fun deleteMealDrink(@PathVariable("bundleId") bundleId: Int, @RequestBody request : MenuItemSummaryDto) {
        model.getMeal(bundleId).removeDrink(request.name)
    }


    //add

    @PostMapping("/bundles/{bundleId}/entrees")
    fun addMealEntree(@PathVariable("bundleId") bundleId: Int, @RequestBody request : MenuItemSummaryDto) {
        model.getMeal(bundleId).addEntree(request.name)
    }



    @PostMapping("/bundles/{bundleId}/sides")
    fun addMealSide(@PathVariable("bundleId") bundleId: Int, @RequestBody request : MenuItemSummaryDto) {
        model.getMeal(bundleId).addSide(request.name)
    }

    @PostMapping("/bundles/drinks")
    fun addMealDrink(@PathVariable("bundleId") bundleId: Int, @RequestBody request : MenuItemSummaryDto) {
        model.getMeal(bundleId).addDrink(request.name)
    }


    @PatchMapping("/bundles/{bundleId}")
fun changeMealType(@PathVariable("bundleId") bundleId: Int,@RequestBody mealType: String) {
        model.getMeal(bundleId).setType(mealType)
    }

    @PostMapping("/bundles")
    fun addMeal(@RequestBody request: Type?) {
        val bundleType: String = request?.type ?: "Bowl"
        model.addMeal(bundleType)
        //val newMealIndex = model.size() - 1
        println("Meal added")
    }

    @DeleteMapping("/bundles/{bundleId}")
    fun removeMeal(@PathVariable("bundleId") bundleId: Int) {
        if (model.size() == 1) {
            model.removeMeal(0)

            model.removeDiscount()
            return
        }

        model.removeMeal(bundleId)
    }

    @PutMapping("/bundles/{bundleId}/split-sides")
    fun toggleSplitSide(@PathVariable("bundleId") bundleId: Int) {
        model.getMeal(bundleId).toggleSplitSide()
    }

    //TODO: Add endpoint for get meal???

    //Menu Items
    //TODO: add endpoint for loadmenuitems
    @GetMapping("/{itemType}")
    fun getMenuItems(@PathVariable("itemType") itemType: String?): ResponseEntity<List<MenuItemSummaryDto>> {

        val items: ArrayList<MenuItem> =  model.getMenuItems(itemType)
        val menuItems =  items.map{ item->
            MenuItemSummaryDto(id = item.id, name = item.name) //Maybe add other menu item attributes
        }
        return ResponseEntity.ok(menuItems)
    }

    @GetMapping("/{itemName}")
    fun getMenuItem(@PathVariable("itemName") itemName: String): ResponseEntity<MenuItemSummaryDto?> {

        val item: MenuItem =  model.getMenuItem(itemName)
        val itemDto = MenuItemSummaryDto(id = item.id, name = item.name) //Maybe add other menu item attributes

        return ResponseEntity.ok(itemDto)

    }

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
    @PostMapping("/bundles/{bundleId}/{selectedItem}")
    fun addItem(@PathVariable("bundleId") bundleId: Int?, @PathVariable("selectedItem") selectedItem: String?) {
        bundleId?.let{
            val meal = model.getMeal(bundleId)

            when (model.getMeal(bundleId).findTypeAndName(selectedItem).key) {
                ("ENTREE") -> meal.addEntree(selectedItem)
                ("SIDE") -> meal.addSide(selectedItem)
                ("DRINK") -> meal.addDrink(selectedItem)
            }
        }
    }


    //Order

    @GetMapping("/complete")
    fun isOrderComplete() =  model.isOrderComplete()

    @GetMapping("/price")
    fun getOrderPrice() = model.total


    @DeleteMapping("")
    fun deleteOrder() {
        model.deleteOrder()
    }

    
    @PostMapping("/orders")
    fun finalizeOrder() {
        try {
            model.finalizeOrder()

            deleteOrder()

        } catch (e: SQLException) {
            e.printStackTrace()
        }
    }



    //TODO: add endpoints that pertain to bundle and meal validity, etc

}
