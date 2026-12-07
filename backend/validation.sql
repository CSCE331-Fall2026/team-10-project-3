-- 52 weeks of sales history
SELECT
    EXTRACT(YEAR FROM ordered_at) AS year,
    EXTRACT(WEEK FROM ordered_at) AS week,
    COUNT(*) AS order_count
FROM customer_order
GROUP BY year, week
ORDER BY year DESC, week DESC
LIMIT 52;

-- Orders at operating hours
SELECT
    EXTRACT(HOUR FROM ordered_at) AS hour,
    COUNT(*) AS order_count,
    SUM(total_amount) AS sales
FROM customer_order
GROUP BY hour
ORDER BY hour;

-- Peak sales days
SELECT
    ordered_at::date AS order_date,
    SUM(total_amount) AS sales
FROM customer_order
GROUP BY order_date
ORDER BY sales DESC
LIMIT 10;

-- Inventory items for 20 menu items
SELECT
    menu_item.id,
    menu_item.name,
    COUNT(DISTINCT recipe_item.inventory_id) AS ingredient_count
FROM menu_item
LEFT JOIN recipe_item ON menu_item.id = recipe_item.menu_item_id
GROUP BY menu_item.id, menu_item.name
ORDER BY ingredient_count DESC
LIMIT 20;

-- Best of the worst
WITH worst_day AS (
    SELECT
        ordered_at::date AS day,
        SUM(total_amount) AS sales
    FROM customer_order
    GROUP BY day
    ORDER BY sales ASC
    LIMIT 1
),
items_sold AS (
    SELECT
        menu_item.id,
        menu_item.name,
        SUM(order_bundle.quantity * item_order.portion) AS total_quantity,
        RANK() OVER (ORDER BY SUM(order_bundle.quantity * item_order.portion) DESC) AS item_rank
    FROM customer_order
    JOIN order_bundle ON order_bundle.order_id = customer_order.id
    JOIN item_order ON item_order.bundle_id = order_bundle.id
    JOIN menu_item ON menu_item.id = item_order.menu_item_id
    WHERE customer_order.ordered_at::date = (SELECT day FROM worst_day)
    GROUP BY menu_item.id, menu_item.name
)
SELECT id, name, total_quantity
FROM items_sold
WHERE item_rank = 1;

-- Multiple applications of a single discount
SELECT
    order_discount.order_id,
    order_discount.discount_id,
    discount.name AS discount_name,
    COUNT(*) AS times_applied
FROM order_discount
JOIN discount ON discount.id = order_discount.discount_id
GROUP BY order_discount.order_id, order_discount.discount_id, discount.name
HAVING COUNT(*) > 1;

-- No orders from the future
SELECT * FROM customer_order WHERE ordered_at > NOW();

-- Menu items with no recipe items
SELECT
    menu_item.id,
    menu_item.name,
    COUNT(DISTINCT recipe_item.id) AS ingredient_count
FROM menu_item
LEFT JOIN recipe_item ON menu_item.id = recipe_item.menu_item_id
GROUP BY menu_item.id, menu_item.name
HAVING COUNT(DISTINCT recipe_item.id) = 0;

-- Greatest upcharge earnings per day, last 7
SELECT day, total_upcharge
FROM (
    SELECT
        ordered_at::date AS day,
        SUM(menu_item.premium_upcharge) AS total_upcharge
    FROM customer_order
    JOIN order_bundle ON order_bundle.order_id = customer_order.id
    JOIN item_order ON item_order.bundle_id = order_bundle.id
    JOIN menu_item ON menu_item.id = item_order.menu_item_id
    GROUP BY day
    ORDER BY day DESC
    LIMIT 7
) AS past_week
ORDER BY total_upcharge DESC;

-- Suspicious sale values (negative total or negative tax or >100% tax)
SELECT
    id,
    total_amount,
    tax_amount
FROM customer_order
WHERE total_amount < 0 OR tax_amount < 0 OR tax_amount > total_amount;
