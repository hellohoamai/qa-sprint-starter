import { test, expect } from '@playwright/test';
import { TodoPage } from '../pages/TodoPage';

/**
 * Hand-written reference suite.
 * Tags: @smoke = runs on every PR in under a minute; @critical = blocks a release.
 * AI-generated tests in tests/generated/ follow the same style.
 */
test.describe('Todo list', () => {
  let todo: TodoPage;

  test.beforeEach(async ({ page }) => {
    todo = new TodoPage(page);
    await todo.goto();
  });

  test('user can add todos @smoke @critical', async () => {
    await todo.add('Book venue', 'Send invites');

    await expect(todo.items).toHaveCount(2);
    await expect(todo.items).toHaveText(['Book venue', 'Send invites']);
    await expect(todo.counter).toHaveText('2 items left');
  });

  test('empty input does not create a todo @smoke', async () => {
    await todo.newTodo.press('Enter');

    await expect(todo.items).toHaveCount(0);
  });

  test('completing a todo moves it out of Active @critical', async () => {
    await todo.add('Book venue', 'Send invites');
    await todo.complete('Book venue');

    await expect(todo.counter).toHaveText('1 item left');
    await todo.show('Active');
    await expect(todo.items).toHaveText(['Send invites']);
    await todo.show('Completed');
    await expect(todo.items).toHaveText(['Book venue']);
  });

  test('user can rename a todo', async () => {
    await todo.add('Book venu');
    await todo.edit('Book venu', 'Book venue');

    await expect(todo.items).toHaveText(['Book venue']);
  });

  test('clear completed removes only finished todos', async () => {
    await todo.add('Book venue', 'Send invites');
    await todo.complete('Book venue');
    await todo.clearCompleted.click();

    await expect(todo.items).toHaveText(['Send invites']);
  });

  test('todos survive a page reload @critical', async ({ page }) => {
    await todo.add('Book venue');
    await todo.complete('Book venue');
    await page.reload();

    await expect(todo.item('Book venue')).toHaveCount(1);
    await expect(todo.item('Book venue').getByRole('checkbox')).toBeChecked();
  });
});
