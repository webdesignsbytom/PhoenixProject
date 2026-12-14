import { test, expect } from '@playwright/test';

// The form uses the browser's own validation for its required fields
// (first name, last name, email, message); phone, location and business name are optional.
test.describe('Contact form', () => {
  test('an empty submit sends nothing and focuses the first required field', async ({ page }) => {
    let posted = false;
    await page.route('**/api/contact/**', (route) => {
      posted = true;
      return route.abort();
    });

    await page.goto('/contact');
    await page.getByRole('button', { name: /submit/i }).click();

    await expect(page.getByRole('textbox', { name: /first name/i })).toBeFocused();
    expect(posted).toBe(false);
  });

  test('required fields are marked required, optional ones are not', async ({ page }) => {
    await page.goto('/contact');

    for (const name of [/first name/i, /last name/i, /^email/i, /message/i]) {
      await expect(page.getByRole('textbox', { name })).toHaveAttribute('required', '');
    }
    for (const name of [/business name/i, /phone number/i, /location/i]) {
      await expect(page.getByRole('textbox', { name })).not.toHaveAttribute('required', '');
    }
  });

  test('a submission with no phone number goes to the API and shows the success message', async ({ page }) => {
    let body = null;
    await page.route('**/api/contact/create-new-contact-form', (route) => {
      body = route.request().postDataJSON();
      return route.fulfill({
        status: 201,
        contentType: 'application/json',
        headers: { 'access-control-allow-origin': '*' },
        body: JSON.stringify({ status: 'success', data: { contactForm: { id: '1' } } }),
      });
    });

    await page.goto('/contact');
    await page.getByRole('textbox', { name: /first name/i }).fill('Ada');
    await page.getByRole('textbox', { name: /last name/i }).fill('Lovelace');
    await page.getByRole('textbox', { name: /^email/i }).fill('ada@example.test');
    await page.getByRole('textbox', { name: /message/i }).fill('A headdress, please');
    await page.getByRole('button', { name: /submit/i }).click();

    await expect(page.getByText('Form submitted successfully!')).toBeVisible();
    expect(body).toMatchObject({ firstName: 'Ada', phoneNumber: '', location: '', businessName: '' });
    // Spam trap: the hidden field is sent empty, with how long the form was open
    expect(body).toMatchObject({ hp_website: '', formTimeMs: expect.any(Number) });
  });
});
