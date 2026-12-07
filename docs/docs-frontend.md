# Frontend Reference Documentation

## Checkout and Pricing Invariants

The checkout implementation uses the following pricing rules:

- **Money in checkout models is integer cents.** Fields named `*Cents` store integer cents; display helpers divide by 100 only for formatting.
- **Sales tax rate is `0.0825`** (8.25%) in the local checkout data source.
- **Base bundle prices are:** Bowl **$8.50**, Plate **$10.50**, and Bigger Plate **$12.50**.
- **Premium upcharges are added on top of the base bundle price.**
- **Drinks are priced separately** from the bundle base price.
- The manager and cashier views frequently use dollar `number` values instead of checkout cents. <!-- TODO: verify whether all backend monetary responses use dollars consistently. -->

## `frontend/src/App.tsx`

Defines the application route tree using React Router. It maps customer, cashier, manager, checkout, authentication, and rewards URLs to page components.

| Signature | Parameters | Returns | Notes |
|---|---|---|---|
| `App(): JSX.Element` | None | Router-wrapped application UI | Default export. Defines routes including `/`, `/login`, `/order`, `/cashier`, `/manager/*`, `/Checkout`, bundle routes, and `/rewards`. `"/Checkout"` differs in capitalization from links that use `"/checkout"`. <!-- TODO: verify route-case behavior in deployment environment. --> |

## `frontend/src/components/ButtonLink.tsx`

Renders either a styled React Router link or a styled button. The rendered element depends on whether a `to` route is provided.

| Signature | Parameters | Returns | Notes |
|---|---|---|---|
| `ButtonLink(props: ButtonLinkProps): JSX.Element` | `text: string`; `to?: string`; `onClick?: () => void`; `className?: string` | A `<Link>` when `to` exists; otherwise a `<button>` | Default export. `onClick` is used only by the button branch. |

## `frontend/src/components/Footer.tsx`

Displays order-navigation controls for going back, cancelling an order, and opening checkout. Cancelling clears the local cart before returning home.

| Signature | Parameters | Returns | Notes |
|---|---|---|---|
| `Footer({ backTo? }): JSX.Element` | `backTo?: string`, default `"/"` | Footer UI | Default export. |
| `cancelOrder(): void` | None | Nothing | Internal helper. Calls `clearCart()` and navigates to `/`. |

## `frontend/src/components/GoogleLoginComponents.tsx`

Provides Google OAuth sign-in and exchanges the Google credential with the application backend. On success, it loads customer data, attempts to load the role, and stores the resulting user object in local storage.

| Signature | Parameters | Returns | Notes |
|---|---|---|---|
| `GoogleLoginComponents(props: GoogleLoginProps): JSX.Element` | `toLanding?: boolean`, default `false` | Google login UI | Default export. |
| `handleGoogleSuccess(credentialResponse: CredentialResponse): Promise<void>` | Google OAuth credential response | Resolves after authentication and optional navigation | Internal helper. Posts the credential to `/auth/google`, then PUTs `/orders/users/{email}`. Stores `{ email, name?, role }` under local-storage key `"user"`. |

## `frontend/src/components/LanguageSelector.tsx`

Hosts the externally created Google Translate widget inside a disclosure-style language menu. It moves the widget into the component while mounted and restores it on cleanup.

| Signature | Parameters | Returns | Notes |
|---|---|---|---|
| `LanguageSelector({ up?, isCheckout? }): JSX.Element` | `up?: boolean`, default `false`; `isCheckout?: boolean`, default `false` | Language-selector UI | Default export. Expects an element with ID `google_translate_element` to exist elsewhere in the page. <!-- TODO: verify widget bootstrap location. --> |

## `frontend/src/components/LargeCard.tsx`

Renders a large bundle-selection card with image, price, and description. Optionally creates a bundle asynchronously before navigating to the meal page.

| Signature | Parameters | Returns | Notes |
|---|---|---|---|
| `LargeCard(props: LargeCardProps): JSX.Element` | `title`, `price`, `description`, `to`, `img`, `alt`; optional `className`, `onSelect` | Bundle card link | Default export. `onSelect` returns a bundle ID intended to be appended as `bundleId` query data. The source uses `navigate\`${to}?bundleId=${bundleId}\`` syntax. <!-- TODO: verify intended `navigate(...)` invocation. --> |

## `frontend/src/components/NavBar.tsx`

Displays the main application navigation, logo, translation control, rewards link, and login/logout control. It can additionally show the current bundle type and price.

| Signature | Parameters | Returns | Notes |
|---|---|---|---|
| `NavBar(props: NavBarProps): JSX.Element` | `bundleType?: string`; `currentPrice?: number`; `className?: string` | Navigation bar | Default export. `currentPrice` is rendered with `toFixed(2)`, implying dollars rather than cents. |
| `Bundle(props: NavBarProps): JSX.Element` | `currentPrice?: number`; `bundleType?: string` | Current bundle label or empty fragment | Internal helper. Shows bundle data when `currentPrice !== null` and `bundleType !== ""`. `undefined` passes the first test. <!-- TODO: verify intended guard. --> |

## `frontend/src/components/NumericStepper.tsx`

Displays a numeric quantity with decrement and increment controls. The decrement control is disabled at zero.

| Signature | Parameters | Returns | Notes |
|---|---|---|---|
| `NumericStepper(props: StepperProps): JSX.Element` | `counter: number`; `onIncrement`; `onDecrement`; `disableIncrement?: boolean` | Stepper UI | Default export. |

## `frontend/src/components/RewardsWheel.tsx`

Shows an animated reward wheel and reports a discount ID after a spin completes. The winning reward is determined from the final rotation angle.

| Signature | Parameters | Returns | Notes |
|---|---|---|---|
| `RewardsWheel(props: RewardWheelProps): JSX.Element` | `onClose`; `onFinish`; `onSpinComplete(discountId)` | Reward-wheel modal | Default export. |
| `getReward(): void` | None | Nothing | Internal helper. Maps wheel angle ranges to discount IDs: `1` for `$2 OFF`, `2` for `5% OFF`, and `3` for `10% OFF`. |
| `spin(): void` | None | Nothing | Internal helper. Starts the transition with at least five full rotations plus a random angle. |

## `frontend/src/components/SimpleCard.tsx`

Displays a selectable menu-item card with an optional selected-state subcontrol. It is used for sides, entrees, and drinks on meal pages.

| Signature | Parameters | Returns | Notes |
|---|---|---|---|
| `SimpleCard(props: SimpleCardProps): JSX.Element` | `title`; `upcharge`; `selected`; `onSelect`; optional `subitem` | Selectable item card | Default export. |

## `frontend/src/components/SiteLoginComponents.tsx`

Contains local-storage-based login helpers and the login/logout button. It also loads a customer's application role from the backend.

| Signature | Parameters | Returns | Notes |
|---|---|---|---|
| `LogInOutButton({ className? }): JSX.Element` | `className?: string`, default `""` | Login link or logout button | Exported. Logout removes `"user"`, clears the local cart, and assigns `/` to `window.location`. |
| `getCustomerRole(email: string): Promise<string>` | Customer email | Customer role string | Exported. Fetches `/orders/users/{email}` and validates `customer.role`. |
| `getCurrentCustomerRole(): string` | None | Stored role or `"customer"` | Exported. Falls back to `"customer"` for missing or invalid local storage. |
| `getCustomerName(includeLastName: boolean): string \| null` | Whether to return the full stored name | Name, email local part, or `null` | Exported. Returns first name when `includeLastName` is false. |
| `loggedInLocally(): boolean` | None | Whether `"user"` exists in local storage | Exported. Presence-based only; it does not validate stored content. |

## `frontend/src/components/SpinNotice.tsx`

Shows a notice linking eligible signed-in customers to the rewards page. Eligibility is based on a reward score threshold of 2000 points.

| Signature | Parameters | Returns | Notes |
|---|---|---|---|
| `SpinNotice(): JSX.Element` | None | Optional rewards notice | Default export. Reads the user email from local storage and calls `getRewardScore`. |

## `frontend/src/components/checkout/OrderConfirmation.tsx`

Displays a successful-order confirmation screen and an optional three-digit order number. It provides a button to return to the starting flow.

| Signature | Parameters | Returns | Notes |
|---|---|---|---|
| `OrderConfirmation(props: OrderConfirmationProps): JSX.Element` | `placedOrder: PlacedOrder`; `onBackToStart: () => void` | Confirmation screen | Exported. Uses `displayNumber`, or `orderId % 1000`, then left-pads to three digits. |

## `frontend/src/components/checkout/OrderItemsPanel.tsx`

Displays all bundles in the current checkout order and provides controls to add more items or remove bundles. Bundle prices are stored and formatted as integer cents.

| Signature | Parameters | Returns | Notes |
|---|---|---|---|
| `OrderItemsPanel(props: OrderItemsPanelProps): JSX.Element` | `order`; `disabled`; `onAddMoreItems`; `onRemoveBundle(bundleId)` | Order-item panel | Exported. |
| `formatMoney(cents: number): string` | Integer-cent amount | USD-formatted amount | Internal helper. Divides cents by 100. |
| `BundleSelections(props: BundleSelectionsProps): JSX.Element \| null` | `label`; `items: string[]` | Selection list or `null` | Internal helper. Omits empty categories. |
| `BundleCard(props: BundleCardProps): JSX.Element` | `bundle`; `disabled`; `onRemove` | Bundle card | Internal helper. Shows incomplete status when `bundle.complete` is false. |

## `frontend/src/components/checkout/OrderSummaryPanel.tsx`

Displays checkout totals, the selected discount, validation messages, errors, and the order-placement control. Checkout summary amounts are integer cents.

| Signature | Parameters | Returns | Notes |
|---|---|---|---|
| `OrderSummaryPanel(props: OrderSummaryPanelProps): JSX.Element` | `order`; `error`; `disabled`; `placingOrder`; `onPlaceOrder` | Order-summary panel | Exported. Allows placement only when at least one bundle exists, the order is complete, and controls are enabled. |
| `formatMoney(cents: number): string` | Integer-cent amount | USD-formatted amount | Internal helper. |
| `formatAdjustment(cents: number): string` | Signed integer-cent adjustment | Signed USD string | Internal helper. Uses `+` for positive and Unicode minus for negative values. |

## `frontend/src/components/checkout/checkoutDataSource.ts`

Defines the checkout data-source contract used by the checkout page. Implementations supply order loading, mutation, discount selection, and placement behavior.

| Signature | Parameters | Returns | Notes |
|---|---|---|---|
| `interface CheckoutDataSource` | N/A | N/A | Exported interface. |
| `CheckoutDataSource.getOrder(): Promise<CheckoutOrder>` | None | Current checkout order | Interface method. |
| `CheckoutDataSource.removeBundle(bundleId: number): Promise<CheckoutOrder>` | Bundle ID | Updated order | Interface method. |
| `CheckoutDataSource.selectDiscount(discountId: number, selected: boolean): Promise<CheckoutOrder>` | Discount ID; selected state | Updated order | Interface method. |
| `CheckoutDataSource.placeOrder(): Promise<PlacedOrder>` | None | Order confirmation data | Interface method. |

## `frontend/src/components/checkout/checkoutDtos.ts`

Declares data-transfer-object shapes for backend checkout endpoints. These types retain backend monetary values as `string | number` before conversion to cents.

| Signature | Parameters | Returns | Notes |
|---|---|---|---|
| `type BackendMenuItemStatusDto = "ACTIVE" \| "INACTIVE"` | N/A | N/A | Exported type. |
| `interface BackendMenuItemDto` | N/A | N/A | Exported DTO. `price` and `premiumUpcharge` are decimal values. |
| `interface BackendOrderSummaryDto` | N/A | N/A | Exported DTO for `GET /orders`. |
| `interface BackendOrderBundleDto` | N/A | N/A | Exported frontend-assembled bundle DTO. |
| `interface BackendDiscountDto` | N/A | N/A | Exported discount DTO. |
| `interface BackendPlacedOrderDto` | N/A | N/A | Exported optional confirmation DTO. |

## `frontend/src/components/checkout/checkoutMappers.ts`

Converts backend checkout DTOs into UI-facing checkout models. Monetary DTO values are converted to integer cents through `decimalMoneyToCents`.

| Signature | Parameters | Returns | Notes |
|---|---|---|---|
| `mapMenuItemDto(dto: BackendMenuItemDto): MenuItem` | Backend menu-item DTO | Checkout menu item | Exported. Converts `price` and `premiumUpcharge` to cents. |
| `mapOrderBundleDto(dto: BackendOrderBundleDto): OrderBundle` | Backend bundle DTO | Checkout bundle | Exported. Converts bundle `price` to cents. |
| `mapDiscountDto(dto: BackendDiscountDto, selectedDiscountId?: number): SelectableDiscount` | Discount DTO; optional selected ID | Selectable discount | Exported. |
| `mapCheckoutOrderDto(summary, bundleDtos, discountDtos, currentDiscount): CheckoutOrder` | Order summary; bundles; discounts; selected discount | Checkout order | Exported. Computes subtotal from mapped bundles; maps total from backend `summary.price`. It does not derive tax or discount cents. <!-- TODO: verify whether those fields are intentionally omitted for backend orders. --> |
| `mapPlacedOrderDto(dto?: BackendPlacedOrderDto \| null): PlacedOrder` | Optional backend placement DTO | Confirmation model | Exported. Uses `orderId` or fallback `id`; display number is modulo 1000. |
| `getDiscountDescription(dto: BackendDiscountDto): string` | Discount DTO | Customer-facing description | Internal helper. Recognizes type text containing percent/fixed/amount/dollar. |

## `frontend/src/components/checkout/checkoutTypes.ts`

Defines checkout UI models. All checkout monetary fields ending in `Cents` are integer cents.

| Signature | Parameters | Returns | Notes |
|---|---|---|---|
| `type MenuItemStatus = "ACTIVE" \| "INACTIVE"` | N/A | N/A | Exported type. |
| `interface MenuItem` | N/A | N/A | Exported. `priceCents` and `premiumUpchargeCents` are integer cents. |
| `interface OrderBundle` | N/A | N/A | Exported. `priceCents` is integer cents. |
| `interface SelectableDiscount` | N/A | N/A | Exported discount display model. |
| `interface CheckoutOrder` | N/A | N/A | Exported. `subtotalCents`, optional `discountCents`, optional `taxCents`, and `totalCents` are integer cents. |
| `interface PlacedOrder` | N/A | N/A | Exported order-confirmation model. |

## `frontend/src/components/checkout/localCheckoutDataSource.ts`

Implements checkout against the browser-local cart, while replaying the cart into the backend when placing an order. It calculates local totals in integer cents.

| Signature | Parameters | Returns | Notes |
|---|---|---|---|
| `localCheckoutDataSource: CheckoutDataSource` | N/A | Checkout data-source implementation | Exported constant. Its methods are documented below. |
| `localCheckoutDataSource.getOrder(): Promise<CheckoutOrder>` | None | Locally assembled order | Builds order from local storage, menu catalog, and discounts. |
| `localCheckoutDataSource.removeBundle(bundleId: number): Promise<CheckoutOrder>` | Local bundle ID | Updated checkout order | Removes from local cart, then rebuilds. |
| `localCheckoutDataSource.selectDiscount(discountId: number, selected: boolean): Promise<CheckoutOrder>` | Discount ID; selected flag | Updated checkout order | Stores selected discount ID or clears it. |
| `localCheckoutDataSource.placeOrder(): Promise<PlacedOrder>` | None | Local display-number confirmation | Replays local bundles to backend, optionally sets a discount, verifies summary completeness and count, finalizes, then clears local cart. |
| `toCents(dollars: number): number` | Dollar number | Rounded cents or `0` | Internal helper. Returns `0` for non-finite input. |
| `indexByName(items: MenuItem[]): Map<string, MenuItem>` | Menu items | Name-indexed map | Internal helper. |
| `loadCatalog(): Promise<MenuCatalog>` | None | Cached menu catalog | Internal helper. Loads entree, side, and drink menu data once; clears cache after failure. |
| `priceBundle(cartBundle: CartBundle, catalog: MenuCatalog): OrderBundle` | Local cart bundle; menu catalog | Priced checkout bundle | Internal helper. Starts with the base bundle price; adds entree/side upcharges; adds each drink’s upcharge and own price. Marks unresolved menu items incomplete. |
| `describeDiscount(dto: BackendDiscountDto): string` | Discount DTO | Description | Internal helper. |
| `discountAmountCents(dto, subtotalCents): number` | Discount DTO; subtotal cents | Discount cents | Internal helper. Supports `PERCENT` and `FIXED`; caps the discount at the subtotal. |
| `loadDiscounts(): Promise<BackendDiscountDto[]>` | None | Discount catalog or empty list | Internal helper. Falls back to `[]` on request or parse failure. Header uses `Accept: "applications/json"`. <!-- TODO: verify intended media type. --> |
| `buildOrder(): Promise<CheckoutOrder>` | None | Fully calculated local checkout order | Internal helper. Calculates discounts before tax, then `Math.round(discounted * 0.0825)` tax. |
| `generateDisplayNumber(): number` | None | Number from `0` through `999` | Internal helper. Uses `crypto.getRandomValues` when available; otherwise `Date.now() % 1000`. |
| `requireItem(name, index): MenuItem` | Saved item name; lookup map | Resolved menu item | Internal helper. Throws for missing names. Source uses tagged-template-like `throw new Error\`...\`` syntax. <!-- TODO: verify intended `new Error(...)` syntax. --> |
| `replayBundle(cartBundle, catalog): Promise<void>` | Local bundle; menu catalog | Resolves after backend bundle recreation | Internal helper. Creates bundle, adds all selections, and adjusts backend split-side state to match whether exactly two local sides exist. |

## `frontend/src/components/checkout/money.ts`

Provides checkout monetary conversion and formatting utilities. It enforces non-negative decimal input when converting backend money to cents.

| Signature | Parameters | Returns | Notes |
|---|---|---|---|
| `decimalMoneyToCents(value: string \| number): number` | Decimal dollar value | Rounded integer cents | Exported. Throws for negative or non-finite values. |
| `formatMoney(cents: number): string` | Integer-cent amount | USD-formatted amount | Exported. Formats zero for non-finite input. |

## `frontend/src/components/manager/ManagerLayout.tsx`

Provides the common manager-page shell: header, manager navigation, accessibility skip link, sidebar, title, and content region.

| Signature | Parameters | Returns | Notes |
|---|---|---|---|
| `ManagerLayout(props: ManagerLayoutProps): JSX.Element` | `title`; `description`; `children` | Manager page layout | Default export. Header logout only navigates home; it does not visibly clear local storage. <!-- TODO: verify intended manager logout behavior. --> |

## `frontend/src/components/manager/RestockReport.tsx`

Loads and displays inventory items at or below restock level. Results are sorted by percentage shortfall.

| Signature | Parameters | Returns | Notes |
|---|---|---|---|
| `RestockReport(): JSX.Element` | None | Restock-report card | Default export. |
| `shortfallPercent(item: InventoryItem): number` | Inventory item | Percent below restock level | Internal helper. Returns `0` when `minimumRestock <= 0`; otherwise may return values above 100 if quantity is negative. <!-- TODO: verify whether negative inventory is possible. --> |

## `frontend/src/components/manager/SalesReport.tsx`

Displays revenue by menu item over a configurable date and time range. It initially loads the preceding seven-day range and can limit display to the top ten rows.

| Signature | Parameters | Returns | Notes |
|---|---|---|---|
| `SalesReport(): JSX.Element` | None | Sales-report card | Default export. |
| `loadReport(): Promise<void>` | None | Resolves after load attempt | Internal helper. Validates that start is not later than end, then calls `getSalesReport`. Source uses `setRangeText\`...\`` syntax. <!-- TODO: verify intended `setRangeText(...)` call. --> |

## `frontend/src/components/manager/UsageReport.tsx`

Displays daily ingredient usage with storage filtering and a date range. It charts up to six most-used ingredients at a time.

| Signature | Parameters | Returns | Notes |
|---|---|---|---|
| `UsageReport(): JSX.Element` | None | Usage-report card | Default export. |
| `niceMax(max: number): number` | Maximum chart value | Rounded chart-axis maximum | Internal helper. |
| `buildSeries(usage: UsageByDay): { days; series; total }` | Usage map by day and ingredient | Sorted day labels, top series, ingredient count | Internal helper. Keeps at most six ingredients. |
| `shortDay(day: string): string` | `YYYY-MM-DD` date string | Short localized day label | Internal helper. |
| `UsageChart(props: UsageChartProps): JSX.Element` | `days`; `series` | SVG line chart | Internal helper. Calculates axis coordinates, labels, and accessible chart summary. |

## `frontend/src/components/manager/XReport.tsx`

Displays today's hourly revenue and order count as an SVG bar chart. Hours later than the current store-time hour are shaded as upcoming.

| Signature | Parameters | Returns | Notes |
|---|---|---|---|
| `XReport(): JSX.Element` | None | X-report card | Default export. |
| `hourName(hour: number): string` | Hour number | 12-hour label | Internal helper. Documents accepted range as `0–24`. |
| `barLabel(amount: number): string` | Dollar revenue | Rounded whole-dollar label | Internal helper. |
| `niceMax(max: number): number` | Maximum revenue | Rounded axis maximum | Internal helper. |
| `XChart(props: XChartProps): JSX.Element` | `hours: HourlyRevenue[]`; `currentHour: number` | SVG bar chart | Internal helper. Assumes 24 hourly entries when used. |

## `frontend/src/components/manager/managerUi.tsx`

Provides shared manager-view styling constants, date/time helpers, error formatting, reusable controls, and report layout components.

| Signature | Parameters | Returns | Notes |
|---|---|---|---|
| `CARD`, `FOCUS`, `RED_BUTTON`, `OUTLINE_BUTTON`, `INPUT`, `LABEL`, `TABLE_BOX`, `TABLE_HEAD` | N/A | Tailwind class strings | Exported constants. |
| `STORE_TIME_ZONE: "America/Chicago"` | N/A | Store time-zone identifier | Exported constant. |
| `formatMoney(amount: number): string` | Dollar amount | USD-formatted amount | Exported. This manager helper expects dollars, not integer cents. |
| `daysAgo(days: number): string` | Number of days before current time | Store-zone date string | Exported. Intended to return `YYYY-MM-DD`. Source contains `days _24_ 60 _60_ 1000`, which is not standard TypeScript multiplication syntax. <!-- TODO: verify source syntax. --> |
| `storeHour(date: Date): number` | Date/time | Store-zone hour `0–23` | Exported. |
| `errorMessage(error: unknown): string` | Unknown thrown value | Screen-safe error message | Exported. |
| `ToggleButton(props: ToggleButtonProps): JSX.Element` | `label`; `isPressed`; `onPress` | Toggle button | Exported. |
| `StorageFilters(props: StorageFiltersProps): JSX.Element` | `groupLabel`; selected `value`; `onChange` | Storage-filter button group | Exported. |
| `ReportCard(props: ReportCardProps): JSX.Element` | `id`; `title`; `description`; `children` | Report card section | Exported. |
| `RequestStatus(props: StatusProps): JSX.Element` | `isLoading`; `error` | Alert, loading status, or empty status element | Exported. |

## `frontend/src/main.tsx`

Bootstraps the React application. It renders `App` under `StrictMode` and Google OAuth context.

| Signature | Parameters | Returns | Notes |
|---|---|---|---|
| `createRoot(...).render(...)` | DOM element `#root` | Renders application | Module side effect; no exported function or class. Uses `VITE_GOOGLE_CLIENT_ID`. |

## `frontend/src/pages/Cashier.tsx`

Provides a cashier workflow for building a backend-managed bundle order. It loads menu options, validates the draft, writes completed selections to backend endpoints, and removes a partially created bundle if a request fails.

| Signature | Parameters | Returns | Notes |
|---|---|---|---|
| `Cashier(): JSX.Element` | None | Cashier page | Default export. Uses dollar values for displayed bundle pricing. Base prices are Bowl `$8.50`, Plate `$10.50`, and Bigger Plate `$12.50`. |
| `money(amount: number): string` | Dollar amount | Two-decimal USD string | Internal helper. |
| `optionLabel(item: MenuItem, showPrice = false): string` | Menu item; whether to show own price | Option label | Internal helper. Drinks use item price when available; otherwise upcharge behavior is used. |
| `replaceAt(list, index, value): string[]` | Source list; replacement index; value | New list | Internal helper. |
| `findItem(options, name): MenuItem` | Menu options; selected name | Matching menu item | Internal helper. Throws if absent. Source uses `throw new Error\`...\`` syntax. <!-- TODO: verify intended syntax. --> |
| `MenuSelect(props: MenuSelectProps): JSX.Element` | Dropdown configuration and change handler | Labeled menu dropdown | Internal helper component. |
| `handleBundleTypeChange(type: BundleType): void` | New bundle type | Nothing | Internal helper. Clears entree selections outside the new bundle’s limit. |
| `handleSplitSideChange(split: boolean): void` | Split-side enabled state | Nothing | Internal helper. Clears second side when disabled. |
| `resetDraft(): void` | None | Nothing | Internal helper. Restores Bowl draft defaults. |
| `handleAddToOrder(): Promise<void>` | None | Resolves after add attempt | Internal helper. Adds sides, entrees, and optional drink to backend; removes the created backend bundle if an error occurs. |

## `frontend/src/pages/Checkout.tsx`

Coordinates checkout loading, bundle removal, order placement, error handling, and confirmation rendering. It uses the local-cart checkout data source by default.

| Signature | Parameters | Returns | Notes |
|---|---|---|---|
| `CheckoutPage(props: CheckoutPageProps): JSX.Element` | Optional `dataSource`, `onBackToStart`, `onAddMoreItems` | Checkout or confirmation page | Default export. Default navigation callbacks assign `/order`. |
| `getErrorMessage(error: unknown, fallback: string): string` | Thrown value; fallback text | Customer-visible error | Internal helper. |
| `loadOrder(): Promise<void>` | None | Resolves after load attempt | Internal callback. Loads through `dataSource.getOrder()`. |
| `updateOrder(actionName, action): Promise<void>` | Pending-action name; update operation | Resolves after update attempt | Internal helper. Prevents overlapping actions. |
| `handlePlaceOrder(): Promise<void>` | None | Resolves after place attempt | Internal helper. Requires a non-empty complete order and no pending action. |

## `frontend/src/pages/Landing.tsx`

Displays the landing page and routes users to ordering, login, cashier, or manager pages according to locally stored user-role data.

| Signature | Parameters | Returns | Notes |
|---|---|---|---|
| `Landing(): JSX.Element` | None | Landing page | Default export. Shows cashier link only for `"cashier"` role and manager link only for `"manager"` role. |

## `frontend/src/pages/Login.tsx`

Displays the Google sign-in page and a route back to the landing page.

| Signature | Parameters | Returns | Notes |
|---|---|---|---|
| `Login(): JSX.Element` | None | Login page | Default export. Uses `GoogleLoginComponents` with `toLanding`. |

## `frontend/src/pages/Meal.tsx`

Displays side, entree, and drink choices for one local-cart bundle. It loads menu categories independently and updates the local cart through request-wrapper functions.

| Signature | Parameters | Returns | Notes |
|---|---|---|---|
| `Meal({ maxEntrees }): JSX.Element` | `maxEntrees: number` | Meal-selection page | Default export. Uses base dollar prices: Bowl `$8.50`, Plate `$10.50`, Bigger Plate `$12.50`. Adds entrée upcharges and drink prices to displayed price; side upcharges are not added in this displayed calculation. <!-- TODO: verify intended side-pricing display behavior. --> |
| `loadEntrees(): Promise<void>` | None | Resolves after entrée load | Internal effect helper. |
| `loadSides(): Promise<void>` | None | Resolves after side load | Internal effect helper. |
| `loadDrinks(): Promise<void>` | None | Resolves after drink load | Internal effect helper. |
| `refreshBundle(): void` | None | Nothing | Internal helper. Reloads the current bundle from local storage. |
| `selectSide(name: string): Promise<void>` | Side name | Resolves after mutation attempt | Internal helper. Adds at most two unique sides; toggles existing side off. |
| `selectEntree(name: string): Promise<void>` | Entrée name | Resolves after mutation | Internal helper. Adds only when selected entrée count is below `maxEntrees`. |
| `deselectEntree(name: string): Promise<void>` | Entrée name | Resolves after mutation | Internal helper. Removes one matching entrée serving. |
| `selectDrink(name: string): Promise<void>` | Drink name | Resolves after mutation | Internal helper. Calls `addDrink` without `await`; wrapper is currently async. <!-- TODO: verify whether this is intentionally fire-and-forget. --> |
| `deselectDrink(name: string): Promise<void>` | Drink name | Resolves after mutation | Internal helper. Calls `removeDrink` without `await`. <!-- TODO: verify whether this is intentionally fire-and-forget. --> |

## `frontend/src/pages/Order.tsx`

Displays available customer bundle types and creates a local-cart bundle before navigation to meal customization.

| Signature | Parameters | Returns | Notes |
|---|---|---|---|
| `Order(): JSX.Element` | None | Bundle-selection page | Default export. Shows Bowl `$8.50`, Plate `$10.50`, and Bigger Plate `$12.50`. |
| `handleButtonSelection(type: BundleType): Promise<number>` | Bundle type | New local bundle ID | Internal helper. Delegates to `createBundle`. |

## `frontend/src/pages/Rewards.tsx`

Displays customer reward points and opens the reward wheel when the customer has at least 2000 points. Successful reward redemption stores the selected discount in the local cart.

| Signature | Parameters | Returns | Notes |
|---|---|---|---|
| `Rewards(): JSX.Element` | None | Rewards page | Default export. Eligibility threshold is `2000` points. |

## `frontend/src/pages/manager/ManagerAnalysis.tsx`

Displays manager reports individually or all together. The active report selection is controlled through shared toggle buttons.

| Signature | Parameters | Returns | Notes |
|---|---|---|---|
| `ManagerAnalysis(): JSX.Element` | None | Manager analysis page | Default export. |
| `isShown(name: ReportName): boolean` | Report name | Whether report should render | Internal helper. |

## `frontend/src/pages/manager/ManagerHome.tsx`

Displays the manager landing page with navigation cards for inventory, menu configuration, order history, and analytics.

| Signature | Parameters | Returns | Notes |
|---|---|---|---|
| `ManagerHome(): JSX.Element` | None | Manager home page | Default export. |

## `frontend/src/pages/manager/ManagerInventory.tsx`

Provides inventory filtering and single-item editing for managers. It validates numeric form values and sends only fields that changed.

| Signature | Parameters | Returns | Notes |
|---|---|---|---|
| `ManagerInventory(): JSX.Element` | None | Inventory page | Default export. |
| `buildEdit(item: InventoryItem, form: EditForm): { edit?: InventoryEdit; error?: string }` | Existing inventory item; form values | Sparse edit object or validation error | Internal helper. Requires non-negative quantity/restock and whole-number shelf life of at least 1. |
| `loadItems(name: FilterName): Promise<void>` | Selected filter name | Resolves after load attempt | Internal helper. |
| `startEdit(item: InventoryItem): void` | Inventory item | Nothing | Internal helper. Initializes edit form state. |
| `saveEdit(): Promise<void>` | None | Resolves after save attempt | Internal helper. Saves only changed fields, closes editor, then reloads current filter. Source uses `setSavedMessage\`...\`` syntax. <!-- TODO: verify intended setter invocation. --> |

## `frontend/src/pages/manager/ManagerMenu.tsx`

Displays manager menu configuration in a sortable table. Managers can toggle active status and edit category, price, and premium upcharge inline.

| Signature | Parameters | Returns | Notes |
|---|---|---|---|
| `ManagerMenu(): JSX.Element` | None | Menu-configuration page | Default export. Monetary values here are dollar numbers. |
| `sortValue(item: ManagerMenuItem, key: SortKey): string \| number` | Menu item; sort key | Comparable field value | Internal helper. |
| `loadMenu(): Promise<void>` | None | Resolves after load attempt | Internal helper. |
| `sortBy(key: SortKey): void` | Selected sort column | Nothing | Internal helper. Toggles direction for current column. |
| `toggleItem(item: ManagerMenuItem): Promise<void>` | Item to activate/deactivate | Resolves after update attempt | Internal helper. Source uses `setMessage\`...\`` syntax. <!-- TODO: verify intended setter invocation. --> |
| `startEdit(item: ManagerMenuItem): void` | Item to edit | Nothing | Internal helper. |
| `saveEdit(item: ManagerMenuItem): Promise<void>` | Original item | Resolves after save attempt | Internal helper. Validates non-negative price and premium upcharge, then saves changed fields only. Source includes tagged-template-like setter calls. <!-- TODO: verify source syntax. --> |

## `frontend/src/pages/manager/ManagerOrders.tsx`

Displays paginated order history with date, order-ID, and item filters. It loads bundle details for an order only when the user opens that order’s item list.

| Signature | Parameters | Returns | Notes |
|---|---|---|---|
| `ManagerOrders(): JSX.Element` | None | Order-history page | Default export. |
| `formatOrderTime(value: string): string` | Backend timestamp | Localized date/time string | Internal helper. |
| `describeBundle(bundle: OrderBundle): { label: string; items: string }` | Backend order bundle | Bundle display label and item text | Internal helper. Uses base prices Bowl `$8.50`, Plate `$10.50`, Bigger Plate `$12.50` to distinguish bundle price from upcharges/drinks. |
| `applyFilters(): void` | None | Nothing | Internal helper. Validates date order and optional whole-number order ID before resetting to page zero. |
| `clearFilters(): void` | None | Nothing | Internal helper. Resets to today's orders. |
| `toggleItems(orderId: number): Promise<void>` | Order ID | Resolves after hide/load operation | Internal helper. Removes cached details when already open; otherwise loads `getOrderItems(orderId)`. |

## `frontend/src/services/cashierRequests.ts`

Provides backend request helpers used by the cashier flow and by local checkout replay. These functions operate on the backend’s in-progress order.

| Signature | Parameters | Returns | Notes |
|---|---|---|---|
| `type BundleType = "Bowl" \| "Plate" \| "Bigger Plate"` | N/A | N/A | Exported type. |
| `type MenuItem` | N/A | N/A | Exported backend menu-item shape. Uses dollar `upcharge` and nullable dollar `price`. |
| `type OrderInfo` | N/A | N/A | Exported backend order-summary shape. |
| `send(method, path, body?): Promise<Response>` | HTTP method; path; optional JSON body | Successful response | Internal helper. Throws on non-OK response. Source uses `fetch\`${...}\`` and `new Error\`${...}\`` syntax. <!-- TODO: verify intended function-call syntax. --> |
| `getMenuItems(itemType: string): Promise<MenuItem[]>` | Menu category text | Matching menu items | Exported. |
| `createOrderBundle(type: BundleType): Promise<number>` | Bundle type | New backend bundle ID | Exported. |
| `removeOrderBundle(bundleId: number): Promise<void>` | Backend bundle ID | Resolves after deletion | Exported. |
| `toggleOrderSplitSide(bundleId: number): Promise<void>` | Backend bundle ID | Resolves after toggle | Exported. |
| `addOrderItem(bundleId, kind, item): Promise<void>` | Bundle ID; `"entrees" \| "sides" \| "drinks"`; menu item | Resolves after add | Exported. |
| `getOrderInfo(): Promise<OrderInfo>` | None | Backend order summary | Exported. |
| `deleteOrder(): Promise<void>` | None | Resolves after deletion | Exported. |
| `setOrderDiscount(discount: unknown): Promise<void>` | Full backend discount object | Resolves after apply | Exported. |
| `getOrderSplitSide(bundleId: number): Promise<boolean>` | Backend bundle ID | Split-side flag | Exported. |
| `finalizeOrder(): Promise<void>` | None | Resolves after finalization | Exported. |

## `frontend/src/services/localCart.ts`

Implements the customer cart in browser local storage. A cart stores bundle selections and one optional selected discount ID.

| Signature | Parameters | Returns | Notes |
|---|---|---|---|
| `type BundleType = "Bowl" \| "Plate" \| "Bigger Plate"` | N/A | N/A | Exported type. |
| `interface CartBundle` | N/A | N/A | Exported local bundle model. |
| `interface LocalCart` | N/A | N/A | Exported cart model. |
| `getCart(): LocalCart` | None | Parsed local cart or new empty cart | Exported. Does not validate malformed JSON. <!-- TODO: verify desired recovery behavior for corrupt local storage. --> |
| `clearCart(): void` | None | Nothing | Exported. Removes the `"cart"` local-storage key. |
| `createBundle(type: BundleType): number` | Bundle type | New local bundle ID | Exported. Allocates `nextBundleId`, adds an empty bundle, and saves. |
| `getRecentBundleId(): number \| undefined` | None | Most recently stored bundle ID | Exported. |
| `addEntree(id: number, entree: string): void` | Bundle ID; entrée name | Nothing | Exported. Adds only up to the type-specific entrée limit. |
| `removeEntree(id: number, entree: string): void` | Bundle ID; entrée name | Nothing | Exported. Removes first matching selection. |
| `addSide(id: number, side: string): void` | Bundle ID; side name | Nothing | Exported. Allows at most two unique sides. |
| `removeSide(id: number, side: string): void` | Bundle ID; side name | Nothing | Exported. Removes all matching side names. |
| `addDrink(id: number, drink: string): void` | Bundle ID; drink name | Nothing | Exported. Allows duplicate drinks. |
| `removeDrink(id: number, drink: string): void` | Bundle ID; drink name | Nothing | Exported. Removes first matching drink. |
| `getBundle(id: number): CartBundle \| undefined` | Bundle ID | Matching local bundle | Exported. |
| `removeBundle(id: number): void` | Bundle ID | Nothing | Exported. |
| `setDiscount(discountId: number \| null): void` | Discount ID or `null` | Nothing | Exported. Replaces, rather than combines with, prior selection. |
| `isBundleComplete(bundle: CartBundle): boolean` | Local bundle | Completion state | Exported. Requires the exact entree count for type and at least one side; drinks are optional. |
| `createNewCart(): LocalCart` | None | New empty cart | Internal helper. |
| `saveCart(cart: LocalCart): void` | Cart | Nothing | Internal helper. Writes serialized cart to local storage. |

## `frontend/src/services/managerRequests.ts`

Provides manager backend API functions for inventory, menu administration, reports, and order history. Request failures are normalized to screen-safe `Error` messages.

| Signature | Parameters | Returns | Notes |
|---|---|---|---|
| `type StorageFilter` | N/A | N/A | Exported: `"all" \| "pantry" \| "fridge" \| "freezer"`. |
| `type StorageType` | N/A | N/A | Exported: `"Dry" \| "Frozen" \| "Refrigerated"`. |
| `type MenuCategory` | N/A | N/A | Exported menu categories. |
| `type InventoryItem`, `InventoryEdit`, `ManagerMenuItem`, `MenuEdit`, `SaleRow`, `HourlyRevenue`, `UsageByDay`, `OrderSummary`, `OrderPage`, `OrderItem`, `OrderBundle`, `OrderFilters` | N/A | N/A | Exported API data models. Monetary fields in manager models are documented and rendered as dollars. |
| `getInventory(storage, lowStock): Promise<InventoryItem[]>` | Storage filter; low-stock flag | Matching inventory list | Exported. For low stock, fetches all storage and filters client-side. |
| `updateInventoryItem(name, edit): Promise<void>` | Item name; sparse edit | Resolves after update | Exported. |
| `getMenu(): Promise<ManagerMenuItem[]>` | None | All manager menu items | Exported. Normalizes either `premiumUpcharge` or legacy `upcharge`. |
| `updateMenuItem(name, edit): Promise<void>` | Item name; sparse edit | Resolves after update | Exported. |
| `getSalesReport(start, end): Promise<SaleRow[]>` | Start/end date-time strings | Revenue rows | Exported. |
| `getUsage(storage, startDate, endDate): Promise<UsageByDay>` | Storage filter; inclusive dates | Daily usage map | Exported. |
| `getRestockReport(storage): Promise<InventoryItem[]>` | Storage filter | Low-stock items | Exported. Fetches all report items and filters client-side. |
| `getXReport(): Promise<HourlyRevenue[]>` | None | Hourly revenue rows | Exported. Expected to return 24 entries. <!-- TODO: verify backend guarantee. --> |
| `getOrders(filters: OrderFilters): Promise<OrderPage>` | Date, optional filters, paging | Order-history page | Exported. |
| `getOrderItems(orderId: number): Promise<OrderBundle[]>` | Order ID | Bundles and items | Exported. |
| `send(method, path, body?): Promise<Response>` | HTTP method; API path; optional JSON body | Successful response | Internal helper. Adds credentials and converts network/API failures to errors. Source uses `fetch\`${...}\`` syntax. <!-- TODO: verify intended `fetch(...)` call. --> |
| `toBackendStorage(storage: StorageFilter): string` | UI storage filter | Backend storage identifier | Internal helper. Maps `"fridge"` to `"refrigerator"`. |
| `filterByStorage(items, storage): InventoryItem[]` | Inventory list; storage filter | Filtered inventory list | Internal helper. |
| `readError(res: Response): Promise<string>` | Failed response | Screen-safe failure message | Internal helper. Uses `{"error": "..."}` when available. |

## `frontend/src/services/requests.ts`

Provides customer-facing request wrappers. Local-cart mutations are exposed through async wrappers, while menu and reward operations call backend endpoints.

| Signature | Parameters | Returns | Notes |
|---|---|---|---|
| `createBundle(type: BundleType): Promise<number>` | Bundle type | New local bundle ID | Exported. Delegates to local cart. |
| `removeBundle(id: number): void` | Bundle ID | Nothing | Exported. Delegates to local cart. |
| `getBundle(id: number)` | Bundle ID | Local bundle or `undefined` | Exported. Return type inferred. |
| `getBundleIds(): Promise<number[]>` | None | Local bundle IDs | Exported. |
| `getCurrentBundleId(): Promise<number \| undefined>` | None | Most recent local bundle ID | Exported. |
| `addSide(bundleId, name): Promise<void>` | Bundle ID; side name | Resolves after local mutation | Exported. |
| `addEntree(bundleId, name): Promise<void>` | Bundle ID; entrée name | Resolves after local mutation | Exported. |
| `addDrink(bundleId, name): Promise<void>` | Bundle ID; drink name | Resolves after local mutation | Exported. |
| `removeDrink(bundleId, name): Promise<void>` | Bundle ID; drink name | Resolves after local mutation | Exported. |
| `removeSide(bundleId, name): Promise<void>` | Bundle ID; side name | Resolves after local mutation | Exported. |
| `removeEntree(bundleId, name): Promise<void>` | Bundle ID; entrée name | Resolves after local mutation | Exported. |
| `interface MenuItem` | N/A | N/A | Exported backend menu-item model. |
| `getMenuItems(type: string): Promise<MenuItem[]>` | Menu category | Backend menu items | Exported. Uses the hard-coded Render backend URL rather than `VITE_API_BASE_URL`. <!-- TODO: verify deployment intent. --> |
| `getRewardScore(email: string): Promise<number>` | User email | Reward score | Exported. |
| `interface Discount` | N/A | N/A | Exported discount model. |
| `redeemReward(email, discountId): Promise<number>` | User email; selected discount ID | Updated reward score | Exported. Loads the discount catalog, PATCHes the selected discount to rewards endpoint, then reloads score. Source uses `fetch\`${...}\`` syntax. <!-- TODO: verify intended `fetch(...)` call. --> |

## `frontend/vite.config.ts`

Defines Vite configuration for React and Tailwind integration. During local development, it proxies `/orders` requests to the Spring backend on port `8081`.

| Signature | Parameters | Returns | Notes |
|---|---|---|---|
| `default defineConfig(config)` | Vite configuration object | Vite config | Default export. Enables React and Tailwind plugins and proxies `/orders` to `http://localhost:8081`. |