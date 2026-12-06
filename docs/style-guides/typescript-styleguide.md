
# Style Guide

## TypeScript (React)

This guide covers naming, formatting, documentation, and readability in TypeScript and JSX.

### Naming Conventions

**Variables**
- Use clear names that describe what the variable does
- Use `camelCase` for all non-constant variables
- Use `SCREAMING_SNAKE_CASE` for constant variables when appropriate
- Length should be under 20 characters
- Prefer `const` over `let` whenever possible
- Use `let` only when a variable needs to be reassigned

**Functions**
- Use clear names that describe what the function does
- Use `camelCase` for all functions
- Length should be under 30 characters
- Each function should have a JSDoc comment displaying its functionality
- Use descriptive action names (e.g., `selectSide()`, `toggleEntree()`, `selectDrink()`)

**Components**
- Use clear names that describe the purpose of the component
- Use `PascalCase` for React component names
- Length should be 5-20 characters whenever practical
- Each component should have a JSDoc comment displaying its functionality
- Component files should use the same name as their primary component (e.g., `Meal.tsx`)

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
- JSDoc should be written for each component and function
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
