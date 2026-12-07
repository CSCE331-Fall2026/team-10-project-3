-- Define menu items and their prices, upcharges, and availability.
CREATE TABLE menu_item (
    id int PRIMARY KEY,
    name varchar NOT NULL UNIQUE,
    category varchar NOT NULL,
    price NUMERIC(10, 2) NOT NULL CHECK (price >= 0),
    premium_upcharge NUMERIC(10, 2) NOT NULL DEFAULT 0 CHECK (premium_upcharge >= 0),
    status varchar NOT NULL DEFAULT 'ACTIVE' CHECK (status IN ('ACTIVE', 'INACTIVE'))
);

-- Define inventory balances, restock thresholds, and storage details.
CREATE TABLE inventory (
    id int PRIMARY KEY,
    name varchar NOT NULL UNIQUE,
    current_quantity DOUBLE PRECISION NOT NULL CHECK (current_quantity >= 0),
    minimum_restock DOUBLE PRECISION NOT NULL CHECK (minimum_restock >= 0),
    storage_type varchar NOT NULL,
    shelf_life_days int NOT NULL CHECK (shelf_life_days > 0)
);

-- Link each menu item to the ingredients it uses.
CREATE TABLE recipe_item (
    id int PRIMARY KEY,
    menu_item_id int REFERENCES menu_item NOT NULL,
    inventory_id int REFERENCES inventory NOT NULL,
    quantity_needed DOUBLE PRECISION NOT NULL CHECK (quantity_needed > 0)
);

-- Define customer accounts, roles, and reward balances.
CREATE TABLE customer (
    id int GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    email varchar UNIQUE,
    role varchar NOT NULL DEFAULT 'customer', -- "customer", "cashier", "manager"
    reward_score NUMERIC NOT NULL CHECK (reward_score >= 0)
);

-- Store the customer, timestamp, totals, and status for each order.
CREATE TABLE customer_order (
    id int PRIMARY KEY, -- maybe do id GENERATED ALWAYS AS IDENTITY PRIMARY KEY
    customer_id int REFERENCES customer(id),
    ordered_at TIMESTAMP NOT NULL,
    tax_amount NUMERIC(10, 2) NOT NULL CHECK (tax_amount >= 0),
    total_amount NUMERIC(10, 2) NOT NULL CHECK (total_amount >= 0),
    status varchar NOT NULL
);

-- Store the bundles and quantities purchased with each order.
CREATE TABLE order_bundle (
    id int PRIMARY KEY,
    order_id int REFERENCES customer_order NOT NULL,
    bundle_type varchar NOT NULL,
    quantity int NOT NULL CHECK (quantity > 0),
    unit_price NUMERIC(10, 2) NOT NULL CHECK (unit_price > 0)
);

-- Record each menu item and portion in an order bundle.
CREATE TABLE item_order (
    id int PRIMARY KEY,
    menu_item_id int REFERENCES menu_item NOT NULL,
    bundle_id int REFERENCES order_bundle NOT NULL,
    portion DOUBLE PRECISION NOT NULL DEFAULT 0 CHECK (portion > 0)
);

-- Define the discount catalog and values.
CREATE TABLE discount (
    id int PRIMARY KEY,
    name varchar NOT NULL UNIQUE,
    discount_type varchar NOT NULL,
    discount_value NUMERIC(5, 2) NOT NULL CHECK (discount_value > 0)
);

-- Record the discounts applied to each order.
CREATE TABLE order_discount (
    id int PRIMARY KEY,
    order_id int REFERENCES customer_order NOT NULL,
    discount_id int REFERENCES discount NOT NULL,
    amount_applied NUMERIC(10, 2) NOT NULL CHECK (amount_applied >= 0)
);
