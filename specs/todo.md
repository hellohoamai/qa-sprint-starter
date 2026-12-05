# Feature: Todo filters and counter

Page: /todomvc/#/
Page object: tests/pages/TodoPage.ts

## Acceptance criteria

- AC-1: The counter shows "1 item left" for one active todo and "N items left" for more.
- AC-2: "Mark all as complete" completes every todo and the counter shows "0 items left".
- AC-3: Unchecking a completed todo puts it back in the Active filter.
- AC-4: The Completed filter shows an empty list when nothing is completed.
- AC-5: A todo title with leading and trailing spaces is saved trimmed.

## Out of scope

- Visual styling
- Performance
