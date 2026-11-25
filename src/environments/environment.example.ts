// Copiar como environment.ts y environment.prod.ts y rellenar con los datos del proyecto REDCap.
// Esos dos ficheros NO se suben al repositorio (contienen el token de la API).
export const environment = {
  production: true,
  redcapUrl: 'https://SERVIDOR-REDCAP/api/',
  redcapToken: 'TOKEN_DE_LA_API',
};
