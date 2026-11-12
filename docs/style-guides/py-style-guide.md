## Style Guide

### Python

#### Naming Conventions

**Variables**
- Use clear names that describe what the variable does
- Use "snake_case" for all non-constant variables
- Use "SCREAMING_SNAKE_CASE" for constant variables
- Length should be under 20 characters

**Functions**
- Use clear names that describe what the function does
- Use "snake_case" for all functions
- Length should be under 30 characters
- Each function should have a docstring displaying its functionality

**Classes**
- Use clear names that describe what the class does
- Use "PascalCase"
- Length should be 5-20 characters
- Each class should have a docstring displaying its functionality

**Spacing**
- Indents should be 4 spaces
- There should be 1 blank line between blocks of code logic
- There should be 2 blank lines between the top-level functions and classes

**Whitespace**
- There should be a space inside parentheses, brackets, and braces, unless empty
- There should be a space around operators and after commas

**Booleans**
- When checking if a boolean is true, use: "if bool_name", not "if bool_name == True"

**Comments**
- A comment should be written for a particularly dense piece of code; otherwise, a comment should not be written

**Docstrings**
- Docstrings should be written for each function and class and should be written in the Google style:
```
def foo( num ):
    """Converts an int to a string

    Args:
        num (int): number being converted 

    Returns:
        str: string version of the given int
    """

    return str( num )
```