# Glow Girl — frontend

## Ejecutar en desarrollo

1. Instala dependencias con `npm install`.
2. Inicia el servidor API desde `backend` con `npm run dev`.
3. Inicia este frontend con `npm run dev`.

El punto de entrada de Vite es `index.html`, que carga `src/main.jsx`. No elimines
`index.html`: Vite lo necesita tanto para desarrollo como para generar `dist`.
Las imágenes originales se importan desde `src/assets`; los archivos con hash de
`dist/assets` se generan automáticamente al ejecutar `npm run build`.

La API debe estar disponible en `http://localhost:4000/api`. Puedes cambiarla
con `VITE_API_URL` en un archivo `.env` del frontend.

## Paneles

El panel privado está organizado en `src/layoust`, `src/components/common`,
`src/Pages` y `src/routes`. El panel administrativo consulta los módulos de la
API; el panel de cliente carga el perfil y las reservas asociadas a la cuenta
autenticada desde `glow_girl`.

La página pública ofrece las rutas `/`, `/login` y `/register`. El registro de
clientes envía los datos personales, correo y contraseña a
`POST /api/auth/register`; la API guarda el perfil en `cliente` y crea su cuenta
en `cuenta_acceso` usando el procedimiento de seguridad de la base de datos.
