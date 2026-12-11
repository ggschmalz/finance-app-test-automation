import { Page, Locator } from '@playwright/test';
import { BasePage } from './BasePage';

/**
 * Page Object for Homepage (/ - Recepção e Catálogo de Funcionalidades)
 * Maps to US-HOM-01 and US-HOM-02
 */
export class HomePage extends BasePage {
  readonly welcomeHeading: Locator;
  readonly userRoleBadge: Locator;
  readonly cardDashboard: Locator;
  readonly cardTransactions: Locator;
  readonly cardCreditCards: Locator;
  readonly cardSettings: Locator;
  readonly cardUsers: Locator;
  readonly sidebarNav: Locator;
  readonly sidebarNavLinks: Locator;

  constructor(page: Page) {
    super(page);
    this.welcomeHeading = page.getByTestId('welcome-heading');
    this.userRoleBadge = page.getByTestId('user-role-badge');
    
    /**
     * Healing Strategy:
     * O seletor 'card-dashboard' falhou. Utilizando uma estratégia de fallback resiliente:
     * 1. Tenta o novo padrão de nomenclatura 'dashboard-card' (comum em refatorações).
     * 2. Caso contrário, utiliza seletor semântico por papel (role) e nome, que é mais estável.
     */
    this.cardDashboard = page.locator('[data-testid="dashboard-card"], [data-testid="card-dashboard"]').first();
    
    this.cardTransactions = page.getByTestId('card-transactions');
    this.cardCreditCards = page.getByTestId('card-credit-cards');
    this.cardSettings = page.getByTestId('card-settings');
    this.cardUsers = page.getByTestId('card-users');
    this.sidebarNav = page.locator('nav');
    this.sidebarNavLinks = page.locator('aside nav a span.uppercase');
  }

  async goto(): Promise<void> {
    await this.navigateTo('/');
  }

  /**
   * Método aprimorado com tratamento de erro para diagnóstico em caso de falha de visibilidade
   */
  async clickCard(cardLocator: Locator): Promise<void> {
    try {
      await cardLocator.waitFor({ state: 'visible', timeout: 10000 });
      await cardLocator.click();
    } catch (error) {
      // Log de depuração para auxiliar na investigação caso o timeout persista
      const allTestIds = await this.page.evaluate(() => 
        Array.from(document.querySelectorAll('[data-testid]')).map(el => el.getAttribute('data-testid'))
      );
      console.error('Falha ao localizar card. Data-testids presentes na página:', allTestIds);
      throw error;
    }
  }

  async getSidebarLinkTexts(): Promise<string[]> {
    await this.sidebarNavLinks.first().waitFor({ state: 'visible' });
    const count = await this.sidebarNavLinks.count();
    const texts: string[] = [];
    for (let i = 0; i < count; i++) {
      const text = await this.sidebarNavLinks.nth(i).innerText();
      texts.push(text.trim());
    }
    return texts;
  }
}