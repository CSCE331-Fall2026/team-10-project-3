import random
import os
import json
import psycopg
import dotenv
from datetime import datetime, timedelta

WEEKS_OF_DATA = 52
MIN_DAILY_ORDERS = 200
MAX_DAILY_ORDERS = 300

OPEN_AT = 9
CLOSE_AT = 21

BUNDLE_PRICES = {
    "BOWL": 8.50,
    "PLATE": 10.50,
    "BIGGER_PLATE": 12.50,
    "BOWL_DRINK": 10.90,
    "PLATE_DRINK": 12.90,
    "BIGGER_PLATE_DRINK": 14.90
}

dotenv.load_dotenv()

DB_NAME = os.getenv( "DB_NAME" )
DB_USER = os.getenv( "DB_USER" )
DB_PASS = os.getenv( "DB_PASS" )
DB_HOST = os.getenv( "DB_HOST" )


def load_json( filepath ):
    """Loads data from a JSON file
    
    Args:
        filepath (str): Path to JSON file

    Returns:
        dict: data loaded from JSON file

    """
    with open( filepath, "r" ) as file:
        return json.load( file )
    

def load_sql( filepath ):
    """Loads SQL from a file
        
    Args:
        filepath (str): Path to SQL file
                    
    Returns:
        str: sql statement from file stored as a string
    
    """
    with open( filepath, "r" ) as file:
        return file.read()


def generate_menu_items( output_file ):
    """Generates SQL statements for generating menu_items

    Args:
        output_file (FileIO): File to write to

    Returns:
        None
    """

    menu_data = load_json( "data-generation/config/menu_item.json" )
    sql_template = load_sql( "data-generation/sql/templates/menu_item.sql" )


    for category_group in menu_data[ "menu_items" ]:
        for item in category_group:
            sql_statement = sql_template.format(
                id = item[ "id" ],
                name = item[ "name" ],
                category = item[ "category" ],
                price = f"{item['price']:.2f}",
                premium_upcharge = f"{item['premium_upcharge']:.2f}"
                )
            output_file.write( sql_statement )
            output_file.write( "\n" )        


def generate_shelf_life( storage_type ):
    """Generates a shelf life based on storage type

    Args:
        storage_type (str): Inventory storage type

    Returns:
        int: Shelf life in days
    """
    if( storage_type == "Refrigerated" ):
        return random.randint( 3, 14 )
    if( storage_type == "Frozen" ):
        return random.randint( 30, 180 )
    if( storage_type == "Dry" ):
        return random.randint( 90, 540 )


def generate_inventory_items ( output_file ):
    """Generates SQL statements for generating inventory
    
        Args:
            output_file (FileIO): File to write to
    
        Returns:
            None
    """

    inventory_data = load_json( "data-generation/config/inventory.json" )
    sql_template = load_sql( "data-generation/sql/templates/inventory.sql" )

    for item in inventory_data[ "inventory" ]:
        storage_type = item[ 'storage_type' ]
        current_quantity = random.randint( item[ 'minimum_restock' ] // 2, item[ 'minimum_restock' ] * 5 )
        sql_statement = sql_template.format(
                        id = item[ 'id' ],
                        name = item[ 'name' ],
                        current_quantity = current_quantity,
                        minimum_restock = item[ 'minimum_restock' ],
                        storage_type = storage_type,
                        shelf_life_days = generate_shelf_life( storage_type )
                        )
        output_file.write( sql_statement )
        output_file.write( "\n" )        



def generate_discount( output_file ):
    """Generates SQL statements for discounts

    Args:
        output_file (FileIO): File to write to
    
    Returns:
        list: list of generated discounts
    """
    DISCOUNT_TYPES = {
        "PERCENT": [ 5, 10, 15, 20 ],
        "FIXED": [ 1, 2, 3, 5 ]
    }


    sql_template = load_sql( "data-generation/sql/templates/discount.sql" )

    generated_discounts = []

    for discount_id in range( 1, 4 ):
        discount_type = random.choice( list( DISCOUNT_TYPES.keys() ) )

        discount_value = random.choice( DISCOUNT_TYPES[ discount_type ] )
    
        sql_statement = sql_template.format(
            id = discount_id,
            name = "Discount " + str( discount_id ),
            discount_type = discount_type,
            discount_value = discount_value
        )

        generated_discounts.append( { "id" : discount_id, "discount_type" : discount_type, "discount_value" : discount_value } )

        output_file.write(sql_statement)
        output_file.write("\n")
    return generated_discounts




def generate_recipe_items( output_file ):
    """Generates SQL statements for recipe items

    Args:
        output_file (FileIO): File to write to

    Returns:
        None
    """
    menu_data = load_json( "data-generation/config/menu_item.json" )

    recipe_data = load_json( "data-generation/config/recipe_item.json" )

    sql_template = load_sql( "data-generation/sql/templates/recipe_item.sql" )

    recipe_item_id = 1

    for category_group in menu_data[ "menu_items" ]:
        for menu_item in category_group:
            for recipe_id in menu_item[ "recipe_items" ]:
                for recipe in recipe_data[ "recipe_items" ]:
                    if recipe_id == recipe[ "inventory_id" ]:
                        sql_statement = sql_template.format(
                            id = recipe_item_id,
                            menu_item_id = menu_item[ "id" ],
                            inventory_id = recipe[ "inventory_id" ],
                            quantity_needed = recipe[ "quantity_needed" ]
                        )
                        output_file.write( sql_statement )
                        output_file.write( "\n" )
                        recipe_item_id += 1


def generate_order_time( order_date ):
    """Generates a random order time


    Args:
        order_date (datetime)
    
    Returns:
        datetime: timestamp for order
    """

    hour = random.randint( OPEN_AT, CLOSE_AT - 1 )

    min = random.randint( 0, 59 )

    sec = random.randint( 0, 59 )

    return order_date.replace( hour = hour, minute = min, second = sec )


def generate_random_order_count( is_peak_day ):
    """Generates number of orders for a day

    Args:
        is_peak_day (bool): Says if day is a peak sales day

    Returns:
        int: number of orders
    """

    order_count = random.randint( MIN_DAILY_ORDERS, MAX_DAILY_ORDERS )

    if( is_peak_day ):
        order_count *= 2

    return order_count
    

def generate_bundle( menu_data ):
    """Generates a random bundle

    Args:
        menu_data (dict): Menu item data
    
    Returns:
        tuple: Bundle type, selected items, and bundle price
    """
    sides = []
    entrees = []
    drinks = []

    for category_group in menu_data[ "menu_items" ]:
        for item in category_group:
            if item[ "category" ] == "SIDE":
                sides.append(item)
            
            if item[ "category" ] == "ENTREE":
                entrees.append(item)

            if item[ "category" ] == "DRINK":
                drinks.append(item)


    bundle_type = random.choice( [ "BOWL", "PLATE", "BIGGER_PLATE", "DRINK" ] )

    selected_items = []

    if bundle_type == "DRINK":
        drink = random.choice( drinks )

        selected_items.append( { "item":drink, "portion": 1.0 } )

        return "DRINK", selected_items, drink[ "price" ]


    split_side = random.choice( [True, False] )

    if split_side:
        selected_sides = random.sample( sides, 2 )

        for side in selected_sides:
            selected_items.append( { "item" : side, "portion" : 0.5 } )

    else:
        side = random.choice( sides )

        selected_items.append( { "item" : side, "portion" : 1.0 } )


    if bundle_type == "BOWL":
        entree_count = 1

    if bundle_type == "PLATE":
        entree_count = 2

    if bundle_type == "BIGGER_PLATE":
        entree_count = 3

    for i in range( entree_count ):
        entree = random.choice( entrees )
        selected_items.append( { "item" : entree, "portion": 1.0 } )

    bundle_price = BUNDLE_PRICES[ bundle_type ]

    for selected_item in selected_items:
        item = selected_item[ "item" ]

        if item[ "category" ] == "ENTREE":
            bundle_price += item[ "premium_upcharge" ]

    add_drink = random.choice( [ True, False ] )

    if add_drink:
        drink = random.choice( drinks )

        selected_items.append( { "item": drink, "portion": 1.0 } )

        bundle_type = bundle_type + "_DRINK"

        bundle_price = BUNDLE_PRICES[ bundle_type ]

        for selected_item in selected_items:
            item = selected_item[ "item" ]

            if item[ "category" ] == "ENTREE":
                bundle_price += item[ "premium_upcharge" ]

    return bundle_type, selected_items, bundle_price


def generate_customer_order( output_file, generated_discounts ):
    """Generates customer order table over 52 weeks

    Args:
        output_file (FileIO): File to write to
    
    Returns:
        list: generated orders
    """
    menu_data = load_json( "data-generation/config/menu_item.json" )

    sql_template = load_sql( "data-generation/sql/templates/customer_order.sql" )

    start_date = datetime.now() - timedelta( weeks = WEEKS_OF_DATA )
    total_days = WEEKS_OF_DATA * 7 
    #picks two random days from range of total_days
    peak_days = random.sample( range( total_days ), 2 )

    order_id = 1
    cust_id = None

    generated_orders = []

    for day_offset in range( total_days ):
        order_date = start_date + timedelta( days = day_offset )

        is_peak_day = day_offset in peak_days

        order_count = generate_random_order_count( is_peak_day )

        for i in range( order_count ):
            order_at_time = generate_order_time( order_date )


            bundle_type, selected_items, subtotal = generate_bundle( menu_data )

            discount_id = None
            amount_applied = 0
            has_discount = random.randint( 1, 100 ) <= 20

            if(has_discount):
                discount = random.choice( generated_discounts )
                discount_id = discount[ "id" ]

                if discount[ "discount_type" ] == "PERCENT":
                    amount_applied = subtotal * discount[ "discount_value" ] / 100

                elif discount[ "discount_type" ] == "FIXED":
                    amount_applied = min( discount[ "discount_value" ], subtotal )

            discounted_subtotal = subtotal-amount_applied

            tax_amount = discounted_subtotal*0.0825
            total_amount = tax_amount + discounted_subtotal
            sql_statement = sql_template.format(
                id = order_id,
                customer_id = cust_id,
                ordered_at = str(order_at_time),
                tax_amount = f"{tax_amount:.2f}",
                total_amount = f"{total_amount:.2f}",
                status = "COMPLETED"
            )

            output_file.write( sql_statement )
            output_file.write( "\n" )
            generated_orders.append( {
                 "order_id": order_id,
                 "customer_id" : cust_id,
                 "bundle_type": bundle_type,
                 "selected_items": selected_items,
                 "bundle_price": subtotal,
                 "discount_id": discount_id,
                 "amount_applied": amount_applied
                   } ) 
            order_id += 1

    return generated_orders


def generate_order_bundle( output_file, generated_orders ):
    """Generates order bundles SQL statements

    Args:
        output_file (FileIO): File to write to
        generated_orders (list): Generated customer orders

    Returns:
        None
    """

    sql_template = load_sql( "data-generation/sql/templates/order_bundle.sql" )


    bundle_id = 1

    for order in generated_orders:
        sql_statement = sql_template.format( 
            id = bundle_id,
            order_id = order[ "order_id" ],
            bundle_type = order[ "bundle_type" ],
            quantity = 1,
            unit_price = f"{order['bundle_price']:.2f}"
        )

        output_file.write( sql_statement )
        output_file.write( "\n" )
        

        order[ "bundle_id" ] = bundle_id

        bundle_id += 1


def generate_item_orders( output_file, generated_orders ):
    """Generates item order SQL statements

    Args:
        output_file (FileIO): File to write to
        generated_orders (list): generated customer orders

    Returns:
        None
    """

    sql_template = load_sql( "data-generation/sql/templates/item_order.sql" )

    item_order_id = 1

    for order in generated_orders:
        for selected_item in order[ "selected_items" ]:
            item = selected_item[ "item" ]

            sql_statement = sql_template.format(
                id = item_order_id,
                menu_item_id = item[ "id" ],
                bundle_id = order[ "bundle_id" ],
                portion = selected_item[ "portion" ]
            )

            output_file.write( sql_statement )
            output_file.write( "\n" )

            item_order_id += 1


def generate_order_discounts( output_file, generated_orders ):
    """Generates order discount table SQL statements

    Args:
        output_file (FileIO): file to write to
        generated_orders (list): generated customer orders

    Returns:
        None
    """

    sql_template = load_sql( "data-generation/sql/templates/order_discount.sql" )

    order_discount_id = 1

    for order in generated_orders:
        if order[ "discount_id" ] != None:
            sql_statement = sql_template.format(
                id = order_discount_id,
                order_id = order[ "order_id" ],
                discount_id = order[ "discount_id" ],
                amount_applied = f"{order['amount_applied']:.2f}"
            )

            output_file.write( sql_statement )
            output_file.write( "\n" )

            order_discount_id += 1


def generate_teardown():
    """Generates SQL statement for dropping tables

    Args:
        None

    Returns:
        None
    """
    with open( "data-generation/sql/output/teardown.sql", "w" ) as output_file:
        output_file.write( "DROP TABLE IF EXISTS order_discount;\n" )
        output_file.write( "DROP TABLE IF EXISTS item_order;\n" )
        output_file.write( "DROP TABLE IF EXISTS order_bundle;\n" )
        output_file.write( "DROP TABLE IF EXISTS recipe_item;\n" )
        output_file.write( "DROP TABLE IF EXISTS discount;\n" )
        output_file.write( "DROP TABLE IF EXISTS customer_order;\n" )
        output_file.write( "DROP TABLE IF EXISTS inventory;\n" )
        output_file.write( "DROP TABLE IF EXISTS menu_item;\n" )
        output_file.write( "DROP TABLE IF EXISTS customer;\n" )


def execute_sql( db_connection, filepath ):
    """Executes sql in db

    Args:
        db_connection (psycopg.Connection): database connection
        filepath (str): path to sql file to run
    
    Returns:
        None
    """ 
    sql = load_sql( filepath )
    with db_connection.cursor() as cursor:
        cursor.execute(sql)
    db_connection.commit()


def main():
    """Connects to DB and manages generation calls

    Args:
        None
    
    Returns: 
        None
    """

    db_connection = psycopg.connect( 
        dbname=DB_NAME,
        user=DB_USER,
        password=DB_PASS,
        host=DB_HOST 
        )
    # print( "Connected to DB" )


    # Open/create populate.sql and fill with required statements
    os.makedirs( "data-generation/sql/output", exist_ok=True )
    with open( "data-generation/sql/output/populate.sql", "w" ) as output_file:
        generate_menu_items( output_file )
        generate_inventory_items( output_file )
        generate_recipe_items( output_file )

        generated_discounts = generate_discount( output_file )

        generated_orders = generate_customer_order( output_file, generated_discounts )

        generate_order_bundle( output_file, generated_orders )
        generate_item_orders( output_file, generated_orders )
        generate_order_discounts( output_file, generated_orders )

    generate_teardown()

    print( "tearing down..." )
    execute_sql( db_connection, "data-generation/sql/output/teardown.sql" )

    print( "building tables..." )
    execute_sql( db_connection, "schema.sql" ) 

    print( "populating tables..." )
    execute_sql( db_connection, "data-generation/sql/output/populate.sql" )
    print( "done!" )
    db_connection.close()



if __name__ == "__main__":
    main()