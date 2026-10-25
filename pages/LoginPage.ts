import { Page, Locator } from '@playwright/test';
import { BasePage } from './BasePage';

/**
 * Page Object for Login and Authentication view
 */
export class LoginPage extends BasePage {
  readonly loginHeading: Locator;
  readonly googleLoginButton: Locator;
  readonly appTitle: Locator;

  constructor(page: Page) {
    super(page);
    this.loginHeading = page.locator('h1, h2').filter({ hasText: /login|entrar|acessar|monetizai/i });
    this.googleLoginButton = page.locator('button, div[role="button"]').filter({ hasText: /google/i });
    this.appTitle = page.getByRole('heading', { name: /monetizai/i });
  }

  async goto(): Promise<void> {
    await this.navigateTo('/login');
  }

  async clickGoogleLogin(): Promise<void> {
    await this.googleLoginButton.click();
  }

  async isGoogleButtonVisible(): Promise<boolean> {
    return await this.googleLoginButton.isVisible();
  }
}
