export const branding = {
  appName: "Passeport de formations",
  companyName: "Henkel",
  companyShortName: "Henkel",
  logoPath: "/henkel-logo.svg",
  logoAlt: "Logo Henkel",
  workbookCreator: "Henkel App",
  supportTeamName: "L'équipe Henkel",
  passportWatermark: "HENKEL • CONFIDENTIEL",
  passportLabel: "Document officiel Henkel",
  passportSubtitle: "Henkel",
  sampleManagerEmail: "manager@henkel-app.local",
} as const;

export const brandPalette = {
  primary: "#ec1b23",
  primaryDark: "#b51218",
  secondary: "#ffffff",
  secondaryDark: "#f7f7f7",
  surface: "#fff5f5",
  surfaceAlt: "#ffffff",
  border: "#f4c8ca",
  ink: "#2b2b2b",
  excelHeaderArgb: "FFEC1B23",
} as const;

export function getBrandCopyright(year = new Date().getFullYear()) {
  return `© ${year} ${branding.companyName}`;
}
