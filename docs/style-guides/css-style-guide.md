
# Style Guide

## CSS

### Naming Conventions

**Classes and IDs**
- Use clear names that describe the purpose of the element
- Use `kebab-case` for CSS class names and IDs
- Use descriptive names instead of abbreviations
- Length should be under 30 characters whenever practical
- Use names that describe the component or element rather than its appearance when possible
- Use consistent naming conventions across related components
- Avoid unnecessary use of IDs when classes can be used instead

**Custom Properties (Variables)**
- Use clear names that describe what the variable represents
- Prefix custom properties with `--`
- Use `kebab-case` for custom property names
- Use descriptive names for colors, spacing, font sizes, and other reusable values
- Define commonly reused custom properties in `:root`

### Spacing

- Use 4 spaces for indentation
- There should be 1 blank line between CSS rule blocks
- There should be 1 blank line between related property groups when needed
- Opening braces should be on the same line as the selector
- Closing braces should be on their own lines
- Each CSS property should be on its own line

### Whitespace

- There should be a space before the opening brace of a CSS rule
- There should be a space after colons in property declarations
- There should be a space after commas in property values
- There should be a space around operators in calculations
- Do not include unnecessary spaces inside parentheses
- End each CSS declaration with a semicolon

### Colors

- Use consistent colors throughout the application
- Prefer reusable CSS custom properties for frequently used colors
- Use descriptive color variables instead of repeatedly writing the same color values
- Use hexadecimal, RGB, or HSL color formats consistently
- Maintain sufficient contrast between text and backgrounds
- Use consistent colors for buttons, backgrounds, borders, and interactive elements
- Avoid introducing new colors when existing project colors can be reused

### Layout and Spacing

- Use Flexbox or CSS Grid for page layouts when appropriate
- Use consistent spacing values throughout the application
- Prefer reusable spacing variables for commonly used margins and padding
- Avoid unnecessary fixed widths and heights
- Use relative units such as `%`, `rem`, and `vh` when appropriate
- Use `min-height` and `max-width` when they provide more flexible layouts
- Avoid unnecessary absolute positioning
- Keep layouts responsive across different screen sizes

### Typography

- Use consistent font families throughout the application
- Use appropriate font sizes and weights to establish visual hierarchy
- Use descriptive font-related custom properties when appropriate
- Maintain readable line heights
- Use consistent text alignment throughout related components
- Avoid unnecessarily small text
- Use font weights consistently for headings, labels, and body text

### Selectors

- Prefer class selectors over element selectors when styling specific components
- Avoid overly complicated selectors
- Avoid unnecessary use of `!important`
- Use pseudo-classes such as `:hover`, `:focus`, and `:active` for interactive states
- Use pseudo-elements such as `::before` and `::after` when appropriate
- Avoid deeply nested selectors
- Keep selectors specific enough to prevent unintended styling conflicts

### Responsive Design

- Use media queries to support different screen sizes
- Use mobile-first styling when appropriate
- Use consistent breakpoints throughout the application
- Ensure layouts work on mobile, tablet, and desktop screens
- Avoid horizontal scrolling unless specifically required
- Make buttons and interactive elements appropriately sized for touchscreens
- Use flexible layouts instead of relying entirely on fixed dimensions

### Interactive Elements

- Provide visual feedback for interactive elements
- Use consistent hover, focus, and active states
- Ensure buttons and links are visually distinguishable
- Provide visible focus indicators for keyboard navigation
- Use transitions when they improve the user experience
- Avoid excessive animations or transitions
- Use `cursor: pointer` for clickable elements when appropriate
- Ensure disabled elements have a visually distinct appearance

### Comments

- A comment should be written for particularly dense or complex styling; otherwise, a comment should not be written
- Comments should explain why a particular styling decision was made rather than simply describing the property
- Use comments to separate major sections when appropriate
- Remove outdated or unnecessary comments

### Organization

- Group related CSS rules together
- Keep component-specific styles organized with their respective components
- Place global styles and reusable styles in appropriate shared files
- Avoid duplicating CSS declarations
- Reuse existing classes and custom properties when appropriate
- Keep styles separate from application logic
- Use consistent naming across related components

### Tailwind CSS

- Use Tailwind utility classes for styling when working with Tailwind CSS
- Keep utility classes organized and readable
- Use consistent utility class ordering throughout the project
- Use responsive prefixes such as `sm:`, `md:`, `lg:`, and `xl:` when appropriate
- Use consistent color and spacing utilities throughout the application
- Use arbitrary values (e.g., `h-[72px]`) only when standard utilities do not meet the design requirements
- Avoid unnecessarily repeating long groups of utility classes
- Extract repeated styling into reusable components when appropriate
- Use conditional class names when styling depends on component state
- Use Tailwind's built-in hover, focus, and disabled variants for interactive states
- Avoid mixing regular CSS and Tailwind CSS unnecessarily
- Prefer existing Tailwind utilities over writing custom CSS for the same styling

### General Practices

- Keep styles readable and consistent
- Avoid unnecessary CSS duplication
- Prefer reusable styles over repeatedly defining the same properties
- Maintain consistent spacing, colors, and typography across the application
- Use semantic class names that describe the purpose of an element
- Avoid unnecessary inline styles
- Ensure styles do not unintentionally affect unrelated components
- Prioritize accessibility and responsive design
- Follow the existing project's styling approach rather than introducing unnecessary new styling systems
