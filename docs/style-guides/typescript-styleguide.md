
# Style Guide

## TypeScript (React)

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

**React State**
- Use `useState` to manage component state
- Use descriptive names for state variables and their setter functions
- Follow the naming convention `const [value, setValue] = useState()`
- Use immutable state updates instead of directly modifying existing state
- Use functional state updates when the new state depends on the previous state
- Keep state variables focused on one responsibility
- Do not create unnecessary state variables

**Functions and Event Handlers**
- Keep functions short and focused on one responsibility
- Use `async` and `await` when working with asynchronous requests
- Use descriptive names for event handlers
- Use arrow functions for short inline event handlers
- Handle errors from asynchronous requests when appropriate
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
 * Selects a side for the current meal.
 *
 * @param name - The name of the selected side.
 */
async function selectSide(name: string): Promise<void> {
    const bundleId = await getCurrentBundleId();

    if (side !== "") {
        await removeSide(bundleId, side);
    }

    await addSide(bundleId, name);
    setSide(name);
}
```

**React Components**
- Each component should have one primary responsibility
- Use functional components instead of class components
- Define prop types using a type alias or interface
- Destructure props when appropriate
- Keep component logic separate from JSX when possible
- Use reusable components to avoid repeating JSX
- Use meaningful component and prop names

**General Practices**
- Keep functions and components short and focused
- Avoid unnecessary code duplication
- Prefer readable code over overly compact code
- Use strict equality (`===` and `!==`) instead of loose equality (`==` and `!=`)
- Use template literals when combining strings and variables
- Handle asynchronous operations appropriately
- Avoid unnecessary mutable variables
- Keep API requests in service files rather than directly inside JSX
- Separate UI components, API requests, and application logic when appropriate
- Ensure state updates accurately reflect successful API requests
