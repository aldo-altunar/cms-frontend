# DevBlog CMS — Frontend

Interfaz web del CMS DevBlog, hecha con **Next.js 16** (App Router), **React 19** y JavaScript. Incluye el sitio público (portafolio y blog) y el panel de administración para editar todo el contenido.

- **API (FastAPI) que necesita este frontend:** https://github.com/aldo-altunar/cms-api
- **Documentación de la API:** [docs/API.md en el repositorio de la API](https://github.com/aldo-altunar/cms-api/blob/main/docs/API.md)

## Rutas

| Ruta | Qué muestra |
| --- | --- |
| `/` | Portafolio y Landing Page, con el contenido editable desde el CMS. |
| `/blog` | Artículos publicados del Dev-Blog. Los borradores no aparecen aquí. |
| `/admin` | CMS con cuatro módulos: Landing Page, Dev-Blog, Páginas y Estadísticas. |

### Módulos del CMS (`/admin`)

- **Landing Page:** edita los textos, botones y bloques de la página de inicio.
- **Dev-Blog:** escribe artículos con vista previa en vivo. `Guardar borrador` los deja privados y `Publicar` los envía a `/blog`.
- **Páginas:** crea sitios estáticos a partir de plantillas, ajusta su apariencia, revisa la vista previa y descarga el `.html` generado.
- **Estadísticas:** visitas, rutas más vistas e historial de actividad, actualizado cada 30 segundos.

Las vistas previas pueden verse en tamaño celular, tablet y escritorio, y en pantalla completa.

## Requisitos

- Node.js 20.9 o superior (probado con Node 26 y npm 11)
- La [API](https://github.com/aldo-altunar/cms-api) en marcha, normalmente en `http://localhost:8000`

## Puesta en marcha

Los comandos están escritos para **PowerShell en Windows**. Donde cambian en macOS/Linux se indica aparte.

### 1. Clonar el repositorio

```powershell
git clone https://github.com/aldo-altunar/cms-frontend.git
cd cms-frontend
```

### 2. Instalar dependencias

```powershell
npm install
```

### 3. Configurar la URL de la API

```powershell
Copy-Item .env.example .env.local
```

En macOS/Linux: `cp .env.example .env.local`.

| Variable | Descripción |
| --- | --- |
| `NEXT_PUBLIC_API_URL` | URL de la API, incluido el prefijo `/api`. Por defecto `http://localhost:8000/api`. |

Esta variable llega al navegador, así que es pública: no pongas contraseñas ni secretos en este archivo. Si abres el sitio desde otro equipo de la red, usa la IP del equipo donde corre la API en lugar de `localhost`.

### 4. Arrancar en modo desarrollo

Con la API ya en marcha:

```powershell
npm run dev
```

Abre `http://localhost:3000`. El CMS está en `http://localhost:3000/admin`.

Para entrar desde otro dispositivo de la red, usa `npm run dev -- --hostname 0.0.0.0` y añade su IP a `allowedDevOrigins` en `next.config.mjs`.

### 5. Versión de producción

```powershell
npm run build
npm run start
```

## Scripts

| Comando | Qué hace |
| --- | --- |
| `npm run dev` | Servidor de desarrollo con recarga automática. |
| `npm run build` | Compila la versión de producción. |
| `npm run start` | Sirve la versión compilada (requiere `npm run build` antes). |
| `npm run lint` | Revisa el código con ESLint. |

## Comportamiento sin conexión con la API

- **`/blog`** muestra artículos de ejemplo, identificados como `Sin conexión: artículos de ejemplo`.
- **`/admin`** no presenta datos de ejemplo como si estuvieran guardados. Avisa del error y no da por guardado nada que la API no haya confirmado.
- **Landing Page** guarda en el navegador una copia de los cambios pendientes y avisa de que no están publicados hasta que la API vuelva a responder.

## Estructura

```
src/
├── app/                 # Rutas del App Router: /, /blog y /admin
├── modules/
│   ├── posts/           # Dev-Blog: editor, tarjeta, lector y tabla de artículos
│   ├── landing/         # Landing Page
│   ├── sites/           # Páginas (sitios estáticos)
│   ├── metrics/         # Estadísticas
│   └── cms/             # Navegación, cabeceras, avisos y guía rápida del CMS
├── shared/              # Cliente HTTP, fachada apiClient, tema y barra de navegación
└── styles/              # Estilos globales, del blog y del CMS
```

Cada módulo separa sus capas:

- `domain/`: funciones puras, sin React ni `fetch`.
- `infrastructure/`: adaptadores HTTP hacia la API.
- `hooks/`: estado y lógica de la interfaz.
- `ui/`: componentes.

Todas las llamadas a la API pasan por la fachada `src/shared/http/apiClient.js`. Ningún componente usa `fetch()` directamente.

## Autor

Aldo Cruz Altunar — Aplicaciones Web, 2026.
