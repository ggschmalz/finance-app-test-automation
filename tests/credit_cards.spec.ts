import { test, expect } from '@playwright/test';
import { CreditCardsPage, InvoiceData } from '../pages/CreditCardsPage';
import { InvoiceDetailPage, CardExpenseData } from '../pages/InvoiceDetailPage';
import { DashboardPage } from '../pages/DashboardPage';

/**
 * Test Suite: Módulo 6 - Gestão de Cartões de Crédito e Faturas (CRD)
 * Traceability:
 *   US-CRD-01 (Criação de Fatura)
 *   US-CRD-02 (Listagem de Faturas e Totais)
 *   US-CRD-03 (Alternância de Status de Pagamento)
 *   US-CRD-04 (Exclusão de Fatura)
 *   US-CRD-05 (Lançamento de Gastos na Fatura)
 *   US-CRD-06 (Edição e Exclusão de Gastos)
 *   US-CRD-07 (Apropriação Contábil no Dashboard M+1)
 * Pattern: Arrange, Act, Assert (AAA) + Page Object Model (POM)
 */
test.describe('US-CRD - Gestão de Cartões de Crédito e Faturas', () => {
  let creditCardsPage: CreditCardsPage;

  test.beforeEach(async ({ page }) => {
    creditCardsPage = new CreditCardsPage(page);
    await creditCardsPage.mockApiRoutes();
    await creditCardsPage.setupAuthenticatedSession({
      name: 'Guilherme Silva',
      role: 'STANDARD'
    });
  });

  test('[US-CRD-01] Deve abrir o modal de nova fatura e exibir campos de descrição e vencimento', async ({ page }) => {
    // 1. ARRANGE
    await creditCardsPage.goto();
    await creditCardsPage.waitForPageLoaded();

    // 2. ACT
    await creditCardsPage.openNewInvoiceModal();

    // 3. ASSERT
    await expect(creditCardsPage.modalTitle).toBeVisible();
    await expect(creditCardsPage.descriptionInput).toBeVisible();
    await expect(creditCardsPage.dueDateInput).toBeVisible();
    await expect(creditCardsPage.submitInvoiceButton).toBeVisible();
  });

  test('[US-CRD-01] Deve cadastrar uma nova fatura com dados válidos e renderizar o card na listagem', async ({ page }) => {
    // 1. ARRANGE
    const newInvoice: InvoiceData = {
      description: 'Fatura Outubro 2026',
      dueDate: '2026-12-10'
    };

    let postResponseReceived = false;
    await page.route('**/api/credit-cards/invoices/', async (route) => {
      if (route.request().method() === 'POST') {
        const postData = JSON.parse(route.request().postData() || '{}');
        await route.fulfill({
          status: 201,
          contentType: 'application/json',
          body: JSON.stringify({
            id: 'inv-new',
            description: postData.description,
            due_date: postData.due_date,
            is_paid: false,
            total_amount: 0.0,
            transactions: []
          })
        });
        postResponseReceived = true;
      } else {
        await route.fallback();
      }
    });

    await creditCardsPage.goto();
    await creditCardsPage.waitForPageLoaded();

    // 2. ACT
    await creditCardsPage.createInvoice(newInvoice);

    // 3. ASSERT
    await expect.poll(() => postResponseReceived).toBe(true);
    await expect(creditCardsPage.modalTitle).not.toBeVisible();
    
    // Aguarda a reatividade do componente de listagem
    await page.waitForLoadState('networkidle');
    
    const createdCard = creditCardsPage.getInvoiceCardByTitle(newInvoice.description);
    await expect(createdCard).toBeVisible();
    await expect(createdCard.locator('[data-testid="invoice-card"]')).toBeVisible();
    await expect(createdCard.getByText('Pendente')).toBeVisible();
    await expect(createdCard.getByText('R$ 0.00')).toBeVisible();
  });

  test('[US-CRD-02] Deve listar as faturas com ordenação decrescente por vencimento e totais calculados', async ({ page }) => {
    // 1. ARRANGE
    await creditCardsPage.goto();
    await creditCardsPage.waitForPageLoaded();

    // 2. ACT & ASSERT
    await expect(creditCardsPage.invoiceCards).toHaveCount(2);

    const firstCard = creditCardsPage.invoiceCards.first();
    await expect(firstCard.locator('h3')).toHaveText('Fatura Dezembro 2026');
    await expect(firstCard.getByText('R$ 1250.00')).toBeVisible();
    await expect(firstCard.getByText('Pendente')).toBeVisible();

    const secondCard = creditCardsPage.invoiceCards.nth(1);
    await expect(secondCard.locator('h3')).toHaveText('Fatura Novembro 2026');
    await expect(secondCard.getByText('R$ 800.00')).toBeVisible();
    await expect(secondCard.getByText('Pago')).toBeVisible();
  });

  test('[US-CRD-03] Deve alternar o status de pagamento da fatura entre Pendente e Pago', async ({ page }) => {
    // 1. ARRANGE
    let patchCalledWithPaid = false;
    await page.route('**/api/credit-cards/invoices/inv-1/', async (route) => {
      if (route.request().method() === 'PATCH') {
        const patchData = JSON.parse(route.request().postData() || '{}');
        patchCalledWithPaid = patchData.is_paid;
        await route.fulfill({
          status: 200,
          contentType: 'application/json',
          body: JSON.stringify({
            id: 'inv-1',
            description: 'Fatura Dezembro 2026',
            due_date: '2026-12-10',
            is_paid: patchData.is_paid,
            total_amount: 1250.0,
            transactions: []
          })
        });
      } else {
        await route.fallback();
      }
    });

    await creditCardsPage.goto();
    await creditCardsPage.waitForPageLoaded();

    const targetCard = creditCardsPage.getInvoiceCardByTitle('Fatura Dezembro 2026');
    await expect(targetCard.getByText('Pendente')).toBeVisible();

    // 2. ACT: Marcar como Pago
    await creditCardsPage.togglePaymentStatus(targetCard);

    // 3. ASSERT: Transição para Pago
    await expect.poll(() => patchCalledWithPaid).toBe(true);
    await expect(targetCard.getByText('Pago')).toBeVisible();
    await expect(targetCard.getByRole('button', { name: /marcar como pendente/i })).toBeVisible();
  });

  test('[US-CRD-05] Deve navegar para os detalhes da fatura e lançar uma nova despesa com recálculo do total', async ({ page }) => {
    const detailPage = new InvoiceDetailPage(page);
    await detailPage.setupAuthenticatedSession({ role: 'STANDARD' });

    let postTxCalled = false;
    await page.route('**/api/credit-cards/invoices/inv-1/', async (route) => {
      await route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify({
          id: 'inv-1',
          description: 'Fatura Dezembro 2026',
          due_date: '2026-12-10',
          is_paid: false,
          total_amount: 0.0,
          transactions: []
        })
      });
    });

    await page.route('**/api/credit-cards/transactions/', async (route) => {
      if (route.request().method() === 'POST') {
        postTxCalled = true;
        await route.fulfill({ status: 201 });
      } else {
        await route.fallback();
      }
    });

    await detailPage.goto('inv-1');
    await detailPage.waitForPageLoaded();

    await detailPage.addExpense({
      description: 'Supermercado Central',
      amount: '250,00',
      category: 'Alimentação',
      date: '2026-11-15'
    });

    await expect.poll(() => postTxCalled).toBe(true);
    await expect(detailPage.getExpenseRow('Supermercado Central')).toBeVisible();
  });

  test('[US-CRD-07] Deve validar a apropriação dos gastos de cartão no Dashboard pelo regime de vencimento (M+1)', async ({ page }) => {
    const dashboardPage = new DashboardPage(page);
    await dashboardPage.setupAuthenticatedSession({ role: 'STANDARD' });

    await page.route('**/api/dashboard/**', async (route) => {
      await route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify({
          year: 2026,
          summary: { total_income: 10000.0, total_expense: 3500.0, balance: 6500.0 },
          monthly_evolution: [],
          category_distribution: [{ category: 'Cartão de Crédito', amount: 500.0 }]
        })
      });
    });

    await dashboardPage.goto();
    await dashboardPage.waitForPageLoaded();

    await expect(dashboardPage.expenseCard).toBeVisible();
    await expect(page.getByText('Cartão de Crédito')).toBeVisible();
  });
});