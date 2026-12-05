# Glow Girl

Aplicación React + Vite con API Node/Express y MariaDB/MySQL. El panel
administrativo gestiona clientes, categorías, servicios, salones, trabajadores,
horarios, reservas y sus servicios relacionados usando el esquema `glow_girl`.

## Preparar la base de datos

1. Inicia MySQL/MariaDB (por ejemplo desde XAMPP).
2. Crea la base `glow_girl` e importa `backend/database/glow_girl (1).sql`
   dentro de esa base.
3. Copia `backend/.env.example` como `backend/.env` y ajusta usuario, contraseña
   y una clave privada para JWT. El nombre predeterminado de la base ya es
   `glow_girl`.

## Iniciar la aplicación

En dos terminales:

```powershell
cd backend
npm install
npm run dev
```

```powershell
cd frontend
npm install
npm run dev
```

El frontend usa `frontend/index.html` como entrada de Vite; ese archivo debe
conservarse. `frontend/src/main.jsx` monta React y carga las rutas de `App.jsx`.
Las imágenes originales viven en `frontend/src/assets`. `frontend/dist` y sus
assets con hash son archivos generados con `npm run build`, no reemplazan a los
archivos fuente.

El backend expone el login y registro en `/api/auth`, el panel de cliente
protegido por JWT en `/api/client/dashboard` y las operaciones administrativas
en `/api/admin`. Las cuentas usan `cuenta_acceso` y su vínculo con `cliente`;
el panel de cliente consulta su perfil y reservas desde `glow_girl`.
Los módulos administrativos trabajan directamente con MariaDB; las opciones de
las relaciones (por ejemplo, categoría, sede o especialista) se cargan desde
los registros reales de Glow Girl, no desde datos simulados del navegador.
