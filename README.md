# Accompain

App para pacientes oncológicos: seguimiento del dolor y de otros síntomas, cuestionarios periódicos, información y mensajes con el equipo médico. Los datos se guardan en REDCap a través de su API.

**Tecnología:** Ionic 5 + Angular 13 + Capacitor 7 (Android e iOS).

## Puesta en marcha

1. `npm install`
2. Copia `src/environments/environment.example.ts` como `environment.ts` y `environment.prod.ts` y rellena la URL y el token de REDCap. Esos ficheros no están en el repositorio.
3. Añade los ficheros de cuestionarios con copyright EORTC, que tampoco se publican (condiciones de uso de la EORTC):
   - `src/app/shared/eortc/modulos-eortc.ts` y `src/app/shared/eortc/scoring-eortc.ts`
   - `src/assets/data/qlq.json` y `src/assets/data/qlqbr.json`
4. Compila con Node 18: `npx ionic build`. Sincroniza con Node 20: `npx cap sync`.
