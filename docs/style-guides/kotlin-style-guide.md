
# Style Guide

## Kotlin

### Naming Conventions

**Variables**
- Use clear names that describe what the variable does
- Use `camelCase` for all non-constant variables
- Use `SCREAMING_SNAKE_CASE` for constant variables
- Length should be under 20 characters
- Prefer `val` over `var` whenever possible

**Functions**
- Use clear names that describe what the function does
- Use `camelCase` for all functions
- Length should be under 30 characters
- Each function should have a KDoc comment displaying its functionality

**Classes**
- Use clear names that describe what the class does
- Use `PascalCase`
- Length should be 5-20 characters
- Each class should have a KDoc comment displaying its functionality

**Spacing**
- Indents should be 4 spaces
- There should be 1 blank line between blocks of code logic
- There should be 2 blank lines between top-level functions and classes
- Opening braces should be on the same line as the declaration
- Closing braces should be on their own lines

**Whitespace**
- There should be no spaces immediately inside parentheses, brackets, or braces
- There should be a space around operators
- There should be a space after commas
- There should be a space after colons when declaring types
- There should be a space after control-flow keywords

**Booleans**
- When checking if a boolean is true, use: `if (boolName)`, not `if (boolName == true)`
- When checking if a boolean is false, use: `if (!boolName)`, not `if (boolName == false)`
- Use descriptive boolean names such as `isValid`, `hasDiscount`, and `isAvailable`

**Null Safety**
- Use nullable types (`?`) only when a value can legitimately be null
- Use safe calls (`?.`) when accessing potentially null values
- Use the Elvis operator (`?:`) to provide default values when appropriate
- Avoid using the non-null assertion operator (`!!`) whenever possible

**Comments**
- A comment should be written for a particularly dense piece of code; otherwise, a comment should not be written
- Comments should explain why something is done rather than simply repeating what the code does
- Remove outdated or unnecessary commented-out code

**KDoc**
- KDoc should be written for each function and class
- KDoc should follow the standard Kotlin documentation format
- Include a description of the functionality
- Include `@param` for parameters when necessary
- Include `@return` when a function returns a value

Example:

```kotlin
/**
 * Adds a meal to the current order.
 *
 * @param bundleType type of meal being added
 */
fun addMeal(bundleType: String?) {
    model.addMeal(bundleType ?: "Bowl")
}
```

**Data Classes**
- Use `data class` for objects primarily intended to store data
- Use descriptive property names
- Prefer immutable properties using `val`
- Use data classes for DTOs when transferring data between application layers

**Spring Boot**
- Use appropriate Spring annotations for controllers and endpoints
- Use `@RestController` for REST API controllers
- Use `@GetMapping` for retrieving data
- Use `@PostMapping` for creating or adding data
- Use `@PutMapping` for updating existing data
- Use `@DeleteMapping` for removing data
- Use `@PathVariable` for values passed through the URL
- Use `@RequestBody` for data passed through the request body
- Keep controller methods focused on handling HTTP requests and responses
- Use dependency injection instead of manually creating dependencies when appropriate
- Use `ResponseEntity` when the endpoint needs to specify an HTTP response or status code

**Error Handling**
- Use `try` and `catch` when an operation may throw an exception
- Catch specific exceptions instead of general exceptions whenever possible
- Avoid silently ignoring exceptions
- Return appropriate HTTP response statuses when handling API errors
- Do not rely solely on `printStackTrace()` for error handling

**General Practices**
- Keep functions short and focused on one responsibility
- Avoid unnecessary code duplication
- Use meaningful parameter and property names
- Prefer Kotlin's type inference when the type is obvious
- Explicitly specify types when doing so improves readability
- Use `when` expressions when checking multiple possible values
- Use string templates (`"$variable"`) instead of string concatenation when appropriate
- Keep classes focused on one responsibility
- Avoid unnecessary global or shared mutable state
