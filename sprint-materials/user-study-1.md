# User Study 1
## Study Goals
- Test the overall experience and functionality of the Project 3 customer-facing ordering process. This includes menu navigation, order customization, and user interface improvements.   
## Questions Asked
### Likert-scale
1. The website is overall easy to use. — Strongly disagree, Disagree, Neutral, Agree, Strongly agree
2. The website is visually appealing. — Strongly disagree, Disagree, Neutral, Agree, Strongly agree
3. The website's controls behaved as I expected them to. — Strongly disagree, Disagree, Neutral, Agree, Strongly agree
4. It was easy to find the items you were looking for. — Strongly disagree, Disagree, Neutral, Agree, Strongly agree
5. Adding items to my order was easy and intuitive. — Strongly disagree, Disagree, Neutral, Agree, Strongly agree
6. The available customization options were easy to find and understand. — Strongly disagree, Disagree, Neutral, Agree, Strongly agree
### Open-ended / interview
1. What was your overall impression of the ordering experience?
2. Did any interactions with the website produce unexpected results? If so, describe what happened.
3. Were there any menu items, controls, or options that were difficult to locate?
4. Did you experience any difficulties navigating between or within pages? If so, where?
5. How was your experience adding additional items or customizing your order?
6. Were there any customization options or order details you expected to see but couldn't find?
7. Were there any steps in the ordering or checkout process that felt unintuitive or unnecessary?
8. If you could change or improve one thing about the website, what would it be?
9. Did you encounter any errors during your experience? If so, describe what happened and what you were doing when it occurred. 

## Participant Results & Observations
<!-- one block per participant / team member -->
### Participant A — Customer (session run by: Aishwarya)
- Likert ratings:
  1. The website is overall easy to use. — 5: Strongly agree
  2. The website is visually appealing. — 3: Neutral
  3. The website's controls behaved as I expected them to. — 5: Strongly agree
  4. It was easy to find the items you were looking for. — 4: Agree
  5. Adding items to my order was easy and intuitive. — 4: Agree
  6. The available customization options were easy to find and understand. — 4: Agree
- Notable quotes:
  1. Unable to order multiple of one entree (ex: triple orange chicken)
  2. Missing Super Greens (currently inactive menu item)
  3. Previous orders still show up in cart after an order is made
  4. Buttons on the main page overlapped and behavior was unintuitive
  5. Bundles page shows bowl selected by default before a bundle is selected
  6. Adding multiple identical bundles is tedious
- Observed behavior (hesitations, errors, friction):
  1. Website appeared unresponsive due to lag when navigating between ordering pages 
  2. No indication of bundle selection while hovering caused confusion
  3. Certain buttons did not work as intended
  4. Checkout page would occasionally show "Internal Server Error: 500" when clicking "To Checkout"

### Participant B — Customer (session run by: Garrett)
- Likert ratings:
  1. The website is overall easy to use. — 3: Neutral
  2. The website is visually appealing. — 2: Disagree
  3. The website's controls behaved as I expected them to. — 3: Neutral
  4. It was easy to find the items you were looking for. — 5: Strongly Agree
  5. Adding items to my order was easy and intuitive. — 4: Agree
  6. The available customization options were easy to find and understand. — 3: Neutral
- Notable quotes:
  1. Suggested adding a cart icon in the top right displaying number of items in order
  2. Browser back button and home page navigation kept previous order items without indicating they were in cart. Did not find out until checkout
  3. Entree selection page displayed a long list which made it tedious to locate entrees
  4. Back arrow hard to find
  5. Suggested keeping footer at the bottom of the page consistently
  6. Items were added to cart even when they were not complete
- Observed behavior (hesitations, errors, friction):
  1. Difficulty locating back arrow
  2. Long entree list slowed down his ordering
  3. Navigating backwards unexpectedly preserved items in cart
  4. Incomplete orders remained in cart which caused confusion
  5. No technical errors were found

### Participant C — Customer (session run by: Ben)
- Likert ratings:
  1. The website is overall easy to use. — 5: Strongly agree
  2. The website is visually appealing. — 4: Agree
  3. The website's controls behaved as I expected them to. — 3: Neutral
  4. It was easy to find the items you were looking for. — 5: Strongly Agree
  5. Adding items to my order was easy and intuitive. — 2: Disagree
  6. The available customization options were easy to find and understand. — 3: Neutral
- Notable quotes:
  1. Expected ability to choose one entree multiple times in their order
  2. Noted that Panda Express serves Coke and Dr. Pepper, which our site does not include
  3. Particularly appreciated that all item choices were made available in one location, not hidden in sub-menus
  4. Wished that menu item options had images to show what they look like
  5. Found it strange that using the browser's arrow keys didn't result in different behavior than using the website's navigation
- Observed behavior (hesitations, errors, friction):
  1. Participant opted to using the browser's back and forward buttons before trying the website's buttons for returning to previous pages
  2. When attempting to use the website's buttons for going to previous pages, participant got a black screen with the text "not found"
  3. Selecting items for the order had a delay before highlighting and communicating their selection on the participant's screen

### Participant D — Customer (session run by: Rylan)
- Likert ratings:
  1. The website is overall easy to use. — 3: Neutral
  2. The website is visually appealing. — 3.5: Slightly Agree
  3. The website's controls behaved as I expected them to. — 5: Strongly Agree
  4. It was easy to find the items you were looking for. — 5: Strongly Agree
  5. Adding items to my order was easy and intuitive. — 5: Strongly Agree
  6. The available customization options were easy to find and understand. — 5: Strongly Agree
- Notable quotes:
  1. Felt the process for splitting a side was unintuitive
  2. Noted that the website should be updated to account for its lack of animations
  3. Suggested that all charges should be listed separately in checkout, rather than combining some of them as it does now
- Observed behavior (hesitations, errors, friction):
  1. The participant did not encounter any errors while using the website
  2. Had trouble using the website's controls for splitting sides on their order
  3. Experienced no friction in locating controls to navigate the process of making their order

## Proposed Design Moves
| Priority | Proposed change | Evidence / justification | Sprint impact |
|----------|-----------------|--------------------------|---------------|
| 1 | Include the option to order multiple of the same entree | This is a common order for many people and is often expected to be available | We will add a user story to cover this functionality |
| 2 | Fix button functionality to work as intended, including moving back to a previous page | This is a common point of confusion for users | We will add a user story to cover this functionality |
| 3 | Update entree selection UI to be more condensed and to locate items with less scrolling | Users frequently cite the page as unappealing and slightly difficult to navigate | We will add a user story to update the design |
| 4 | Previous orders will no longer show up in checkout after an order is made | This is a clear bug that confuses users | We will add a user story to fix this bug |
| 5 | Remove the default bundle and price shown during the bundle selection page | The value does not update with user interaction, and confuses the user into thinking they’ve selected something they didn’t | We will add a user story to revise this functionality |
| 6 | Revise system for split sides UI to be more intuitive | Users cite the functionality to be slightly confusing to use | We will add a user story to update the design |
| 7 | Add a more detailed price breakdown for users in the checkout screen | Users describe this to be a nice Quality-of-Life improvement they’d like to see | We will add a user story to work on this addition |
| 8 | Include images for sides, entrees, and drinks | Users describe this to be a nice Quality-of-Life improvement they’d like to see | We will add a user story to work on this addition |

