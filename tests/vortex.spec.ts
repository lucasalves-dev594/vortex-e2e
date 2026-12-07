import { test, expect, type Page } from '@playwright/test';

/** Botão da barra inferior. O app escreve os rótulos em maiúsculas (ex.: "TREINO"). */
const navButton = (page: Page, label: string) =>
  page.getByRole('button', { name: new RegExp(`${label.toUpperCase()}$`) });

/**
 * O login do protótipo é visual: qualquer clique em "Entrar no Vortex" avança.
 * Fluxo: login -> carregamento (~2,2 s) -> escolha de plano -> app.
 */
async function login(page: Page) {
  await page.goto('/');
  await page.getByRole('button', { name: 'Entrar no Vortex' }).click();
  await page.getByRole('button', { name: 'Continuar grátis' }).click();
  await expect(page.getByText('Olá, Lucas')).toBeVisible();
}

test.describe('Tela de login', () => {
  test('carrega sem erros de JavaScript', async ({ page }) => {
    const errors: string[] = [];
    page.on('pageerror', (e) => errors.push(e.message));
    await page.goto('/');
    await expect(page.getByText('Live in Motion')).toBeVisible();
    expect(errors).toEqual([]);
  });

  test('mostra marca, campos e botões de acesso', async ({ page }) => {
    await page.goto('/');
    await expect(page.getByText('VORTEX', { exact: true })).toBeVisible();
    await expect(page.getByPlaceholder('E-mail')).toBeVisible();
    await expect(page.getByPlaceholder('Senha')).toBeVisible();
    await expect(page.getByRole('button', { name: 'Entrar no Vortex' })).toBeVisible();
    await expect(page.getByRole('button', { name: 'Google' })).toBeVisible();
    await expect(page.getByRole('button', { name: 'Apple' })).toBeVisible();
  });

  test('alternar para "Criar conta" muda o botão principal', async ({ page }) => {
    await page.goto('/');
    await page.getByRole('button', { name: 'Criar conta', exact: true }).click();
    await expect(page.getByRole('button', { name: 'Criar minha conta' })).toBeVisible();
    await expect(page.getByText('Esqueci minha senha')).toBeHidden();
    await page.getByRole('button', { name: 'Entrar', exact: true }).click();
    await expect(page.getByRole('button', { name: 'Entrar no Vortex' })).toBeVisible();
  });

  test('entrar leva ao app', async ({ page }) => {
    await login(page);
    await expect(page.getByText('Vortex Score')).toBeVisible();
  });
});

test.describe('Escolha de plano', () => {
  test('depois do carregamento mostra os dois planos', async ({ page }) => {
    await page.goto('/');
    await page.getByRole('button', { name: 'Entrar no Vortex' }).click();
    await expect(page.getByText('Vortex Free')).toBeVisible();
    await expect(page.getByText('Vortex Estelar')).toBeVisible();
    await expect(page.getByText('R$ 24,90')).toBeVisible();
    await expect(page.getByRole('button', { name: 'Assinar Estelar' })).toBeVisible();
  });

  test('o plano Estelar também leva ao app', async ({ page }) => {
    await page.goto('/');
    await page.getByRole('button', { name: 'Entrar no Vortex' }).click();
    await page.getByRole('button', { name: 'Assinar Estelar' }).click();
    await expect(page.getByText('Olá, Lucas')).toBeVisible();
  });
});

test.describe('Navegação do app', () => {
  test.beforeEach(async ({ page }) => login(page));

  const conteudoPorAba: Array<[string, string]> = [
    ['Home', 'Vortex Score'],
    ['Treino', 'Semana atual'],
    ['Comunidade', 'Grupos'],
    ['Serviços', 'Raio de busca'],
    ['Perfil', 'Sistema de níveis Vortex'],
  ];

  for (const [aba, texto] of conteudoPorAba) {
    test(`aba ${aba} mostra o seu conteúdo`, async ({ page }) => {
      await navButton(page, aba).click();
      await expect(page.getByText(texto, { exact: true })).toBeVisible();
    });
  }
});

test.describe('Home', () => {
  test.beforeEach(async ({ page }) => login(page));

  test('suplementos: um tomado e um pendente', async ({ page }) => {
    await expect(page.getByText('Tomado', { exact: true })).toHaveCount(1);
    await expect(page.getByText('Pendente', { exact: true })).toHaveCount(1);
  });
});

test.describe('Treino', () => {
  test.beforeEach(async ({ page }) => {
    await login(page);
    await navButton(page, 'Treino').click();
  });

  test('abrir um treino mostra a execução guiada e permite navegar entre exercícios', async ({ page }) => {
    await page.getByText('Pernas').click();
    await expect(page.getByText('Execução Guiada · Lyra')).toBeVisible();
    await expect(page.getByText('Joelhos seguem a direção dos pés')).toBeVisible();
    await expect(page.getByRole('button', { name: '← Anterior' })).toBeDisabled();

    await page.getByRole('button', { name: 'Próximo →' }).click();
    await expect(page.getByText('Pés na largura dos ombros')).toBeVisible();

    await page.getByRole('button', { name: '✕' }).click();
    await expect(page.getByText('Execução Guiada · Lyra')).toBeHidden();
  });

  test('dia de descanso não abre a execução guiada', async ({ page }) => {
    await page.getByText('Descanso').click();
    await expect(page.getByText('Execução Guiada · Lyra')).toBeHidden();
  });
});

test.describe('Comunidade', () => {
  test('seguir e deixar de seguir alterna o botão', async ({ page }) => {
    await login(page);
    await navButton(page, 'Comunidade').click();

    const seguindo = page.getByRole('button', { name: 'Seguindo', exact: true });
    const seguir = page.getByRole('button', { name: 'Seguir', exact: true });
    await expect(seguindo).toHaveCount(1);
    await expect(seguir).toHaveCount(2);

    await seguir.first().click();
    await expect(seguindo).toHaveCount(2);
    await expect(seguir).toHaveCount(1);

    await seguindo.first().click();
    await expect(seguindo).toHaveCount(1);
    await expect(seguir).toHaveCount(2);
  });
});

test.describe('Serviços', () => {
  test('o raio de busca acompanha o controle deslizante', async ({ page }) => {
    await login(page);
    await navButton(page, 'Serviços').click();
    await expect(page.getByText('10 km', { exact: true })).toBeVisible();

    await page.locator('input[type="range"]').fill('15');
    await expect(page.getByText('15 km', { exact: true })).toBeVisible();
    await expect(page.getByText('5 profissionais próximos')).toBeVisible();
  });
});

test.describe('Perfil', () => {
  test.beforeEach(async ({ page }) => {
    await login(page);
    await navButton(page, 'Perfil').click();
  });

  test('mostra seguidores e progresso para o próximo nível', async ({ page }) => {
    await expect(page.getByText('12.400', { exact: true })).toBeVisible();
    await expect(page.getByText(/PLATINA EM 87\.600/)).toBeVisible();
  });

  test('galeria alterna entre grade e lista', async ({ page }) => {
    const datas = page.getByText('Jun 2026', { exact: true });
    await expect(datas).toHaveCount(0);
    await page.getByRole('button', { name: '☰' }).click();
    await expect(datas).toHaveCount(9);
    await page.getByRole('button', { name: '⊞' }).click();
    await expect(datas).toHaveCount(0);
  });
});
