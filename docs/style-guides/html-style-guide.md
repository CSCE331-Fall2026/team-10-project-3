# Style Guide

## HTML

Use this guide when adding or editing HTML. The examples follow the conventions in [`frontend/index.html`](../../frontend/index.html). React component markup follows the [TypeScript (React) style guide](typescript-styleguide.md#jsx).

### Document Structure

- Start with `<!doctype html>` and set the document language with `<html lang="en">`.
- Declare UTF-8 in `<head>`. Include a descriptive `<title>` and use `width=device-width, initial-scale=1.0` for the viewport.
- Keep metadata and the favicon link in `<head>`. Place page content and mount elements in `<body>`.
- For the Vite app shell, keep the `root` mount element and load the module entry point after it.

### Formatting

- Use lowercase tag and attribute names, and double quotes around attribute values.
- Indent new markup by two spaces per nesting level. Keep short tags on one line and put each attribute on its own line when a tag spans several lines.
- Match the app shell's trailing `/>` style for void elements such as `<meta>` and `<link>`. Include end tags for containers and scripts.
- Write boolean attributes by name, as in `<div hidden>`.
- Keep IDs stable when React or a third-party script uses them as hooks. The current hooks include `root` and `google_translate_element`.

### Content and Controls

- Use semantic elements for content, navigation, forms, and tables when writing page markup.
- Give informative images meaningful `alt` text. Use an empty `alt=""` for purely decorative images.
- Use a link for navigation and a button for an action. Associate each visible form label with its control.
- Keep responsive styling in CSS or Tailwind utilities. Preserve access to content and controls at narrow viewport widths.

### App Entry Point

```html
<div id="root"></div>

<script type="module" src="/src/main.tsx"></script>
```
