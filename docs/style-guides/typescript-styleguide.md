
# Style Guide

## TypeScript (React)

This guide covers naming, formatting, documentation, and readability in TypeScript and JSX.

### Naming Conventions

**Variables**
- Use descriptive names. Keep the words needed to make a value’s purpose clear, as in `defaultCheckoutDataSource`.
- Use `camelCase` for ordinary variables, state, and object bindings, including most `const` declarations.
- Use uppercase names for fixed values and configuration keys that are deliberately treated as constants, such as `MAX_ENTREES` and `API_BASE_URL`.
- Use `const` when the binding stays the same and `let` when it is reassigned.

**Functions**
- Use descriptive `camelCase` action names such as `loadAvailableDiscounts` and `selectSide`.
- Use named function declarations or named `const` bindings for handlers and callbacks, following the surrounding code.
- Each named function should have a JSDoc comment describing its purpose.

**Components**
- Use descriptive `PascalCase` names for React components, such as `GoogleLoginComponents`.
- Each component should have a JSDoc comment describing its purpose.
- Use a filename that identifies the component or route, such as `Meal.tsx` or `Checkout.tsx` for `CheckoutPage`.

**Types and Interfaces**
- Use `PascalCase` for type aliases and interfaces
- Use clear names that describe the data being represented
- Use `type` or `interface` to define component props and object structures
- Use descriptive property names

**Spacing**
- Indents should be 4 spaces
- There should be 1 blank line between blocks of code logic
- There should be 2 blank lines between top-level functions and components
- Opening braces should be on the same line as declarations and control structures
- Closing braces should be on their own lines
- JSX elements should be formatted consistently, with attributes on separate lines when appropriate

**Whitespace**
- There should be no spaces immediately inside parentheses, brackets, or braces
- There should be a space around operators
- There should be a space after commas
- There should be a space after colons when declaring types
- There should be a space after control-flow keywords
- Arrow functions should have spaces around the arrow (`=>`)

**Booleans**
- When checking if a boolean is true, use: `if (boolName)`, not `if (boolName === true)`
- When checking if a boolean is false, use: `if (!boolName)`, not `if (boolName === false)`
- Use descriptive boolean names such as `isSelected`, `hasDiscount`, and `isAvailable`
- Use strict equality (`===`) when comparing values

**Types**
- Explicitly define types for function parameters and return values when appropriate
- Use TypeScript types to describe component props and state
- Use `string`, `number`, and `boolean` for basic data types
- Use arrays with descriptive element types (e.g., `string[]`)
- Avoid using `any` whenever possible
- Use union types when a value can have multiple specific types
- Prefer type inference when the type is obvious

**React State Naming**
- Use descriptive names for state variables and their setter functions
- When a hook returns a state value and its setter, name them `[value, setValue]`

**Functions and Event Handlers**
- Keep functions short and focused on one responsibility
- Use descriptive names for event handlers
- Use arrow functions for short inline event handlers
- Avoid duplicating code when a reusable function would be more appropriate

**JSX**
- Use `PascalCase` for React component names
- Use `camelCase` for JSX properties and event handlers
- Use `className` instead of `class` for CSS classes
- Use self-closing tags for components without children
- Use meaningful names for component properties
- Place each JSX attribute on its own line when a component has multiple attributes
- Use parentheses around multiline JSX returned by a component
- Keep JSX readable and avoid unnecessarily complicated expressions inside JSX

**Imports**
- Import only the modules and functions that are needed
- Remove unused imports
- Group imports by category when appropriate
- Keep third-party imports separate from local project imports
- Avoid unnecessary commented-out imports

**Comments**
- A comment should be written for a particularly dense piece of code; otherwise, a comment should not be written
- Comments should explain why something is done rather than simply repeating what the code does
- Remove outdated or unnecessary commented-out code
- Use `TODO` comments to identify unfinished functionality

**JSDoc**
- Write JSDoc for every component and named function. Document inline callbacks when the surrounding code needs additional context.
- JSDoc should describe the functionality of the component or function
- Use `@param` to document parameters when necessary
- Use `@returns` to describe returned values when appropriate

Example:

```typescript
/**
 * Formats the price of a bundle.
 *
 * @param price - The price of the bundle in dollars.
 * @returns The formatted price.
 */
function formatBundlePrice(price: number): string {
    return `$${price.toFixed(2)}`;
}
```

**React Components**
- Define prop types using a type alias or interface
- Destructure props when appropriate
- Use reusable components to avoid repeating JSX
- Use meaningful component and prop names

**General Practices**
- Keep functions and components short and focused
- Avoid unnecessary code duplication
- Prefer readable code over overly compact code
- Use strict equality (`===` and `!==`) instead of loose equality (`==` and `!=`)
- Use template literals when combining strings and variables
- Avoid unnecessary mutable variables
