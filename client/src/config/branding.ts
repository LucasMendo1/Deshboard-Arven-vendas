export const branding = {
  appName: import.meta.env.VITE_APP_NAME || 'Dashboard ARVEN',
  appDescription: import.meta.env.VITE_APP_DESCRIPTION || 'Plataforma de Inteligência de Marketing',
  companyName: import.meta.env.VITE_COMPANY_NAME || 'ARVEN Marketing',
  logoUrl: import.meta.env.VITE_LOGO_URL || '/arven-logo.png',
  // Preço unitário usado para cálculo de receita (pode ser sobrescrito via env)
  unitPrice: Number(import.meta.env.VITE_UNIT_PRICE) || 289.9,
};
