# Fit Tracker

PWA instalable para organizar y registrar rutinas de fuerza en casa con un set ajustable de hasta 15 kg. Funciona sin conexión, no necesita cuentas ni backend y guarda todo en tu dispositivo.

**App publicada:** https://matiasatorress.github.io/fit-tracker/

## Qué incluye

- **Una rutina Full Body** para repetir tres veces por semana en días no consecutivos (por ejemplo, lunes, miércoles y viernes). Empieza con 2 series por ejercicio y cargas manejables; el cuarto día queda para más adelante.
- **Perfil y peso corporal**: edad, sexo, estatura, objetivo, nivel, lugar de entrenamiento y frecuencia; registro de peso con peso inicial (50 kg), mediciones periódicas y gráfico de evolución.
- **Biblioteca con 28 ejercicios**: 9 usados en la rutina actual (incluye calentamiento y guía de recuperación) y el resto como alternativas. Cada uno incluye ilustración de posición inicial y final, músculos trabajados, pasos, consejos técnicos, errores frecuentes, alternativas más fáciles y tu progresión personal. Los 9 ejercicios de Full Body tienen además una **imagen demostrativa generada con IA** y un **vídeo de YouTube integrado**.
- **Sesión guiada**: pesos y repeticiones precargados, check por serie, añadir o quitar series, temporizador de descanso con sonido/vibración, pausa y reanudación, finalizar o descartar.
- **Progresión conservadora**: carga inicial suave, foco en técnica y repeticiones, y subida de peso solo tras dos sesiones seguidas completando el tope en todas las series. Sin subidas automáticas.
- **Historial y progreso**: últimas sesiones, estadísticas, gráfico semanal, evolución por ejercicio, récords personales y detalle de cada sesión.
- **Respaldo local**: exportar e importar un archivo JSON con historial, perfil, registros de peso, límites y preferencias.
- **Ajustes**: límites de equipo, avisos del temporizador e instalación como app.

## Rutina Full Body

| Día | Plan |
| --- | --- |
| Lunes | Full Body |
| Martes | Descanso |
| Miércoles | Full Body |
| Jueves | Descanso |
| Viernes | Full Body |
| Sábado | Descanso o actividad ligera |
| Domingo | Descanso |

La misma sesión cada vez: sentadilla goblet, press de pecho en suelo, remo a un brazo, peso muerto rumano, zancadas hacia atrás, press de hombros, curl de bíceps, elevaciones de pantorrillas y dead bug. Entre 1 y 2 series por ejercicio, con calentamiento guiado de 7–8 minutos, preparación específica de 2–4 minutos y vuelta a la calma.

El programa dura 6 semanas: 2 días en la semana 1 y 3 días desde la semana 2 si te recuperas bien.

## Imágenes y vídeos de los ejercicios

- **Imágenes**: los 9 ejercicios de Full Body usan imágenes demostrativas generadas con IA (estilo fotográfico, gimnasio oscuro con acento lima), guardadas en `src/assets/exercises/` en formato WebP. Se incluyen en la app y en la caché del service worker, así que funcionan sin conexión. El resto de la biblioteca mantiene la ilustración SVG.
- **Vídeos**: cada ejercicio de Full Body tiene un tutorial de YouTube en español (ID, título y canal en `src/data/exercises.js`). La ficha muestra la imagen como portada con un botón de reproducción; el reproductor (`youtube-nocookie.com`) solo se carga al pulsar y necesita conexión a internet. La app no contacta con YouTube hasta entonces.
- Si una imagen no está disponible, se muestra automáticamente la ilustración SVG como respaldo.

Las rutinas antiguas A, B y C se conservan internamente para poder mostrar sesiones ya registradas; la app siempre recomienda Full Body. No recomienda entrenar el mismo día ni el día siguiente al último entrenamiento: si decides hacerlo, te avisa y te permite continuar.

## Límites de equipo y progresión

Por defecto se asume un set de hasta 15 kg:

| Equipo | Límite por defecto | Cómo se cuenta |
| --- | --- | --- |
| Mancuernas | 7,5 kg | Por mancuerna |
| Barra | 15 kg | Peso total montado |
| Kettlebell | 15 kg | Peso total del accesorio |

Puedes cambiar estos valores en **Ajustes → Límites de tu equipo**. La app nunca te sugerirá superar el límite configurado.

Reglas de progresión:

1. **Sin historial**: carga inicial orientativa del 40 % del límite, redondeada a 0,5 kg, o peso corporal en ejercicios como flexiones y plancha.
2. **Mientras no llegues al tope de repeticiones en todas las series**: mantén el peso y suma repeticiones (o segundos).
3. **Una sesión completa en el tope**: consolídala; todavía no se sube el peso.
4. **Dos sesiones seguidas en el tope con el mismo peso**: sube 1,5 kg (redondeado a 0,5 kg) sin superar el límite.
5. **Al llegar al límite de tu equipo**: añade una serie (hasta 4 en total) y después intensifica la técnica (pausas, bajada lenta, más control).
6. **Peso corporal**: progresa en repeticiones o tiempo, luego añade una serie (hasta 4) y finalmente pasa a una variante más difícil.

Los cambios de límites no alteran el historial ya registrado; solo afectan a las próximas recomendaciones y sesiones.

## Instalar en el celular

Fit Tracker es una PWA. Una vez publicada:

- **Android (Chrome)**: abre la URL, entra al menú ⋮ y elige **Instalar aplicación** o **Añadir a pantalla de inicio**. También puedes usar el botón **Instalar Fit Tracker** en Ajustes si el navegador lo ofrece.
- **iPhone (Safari)**: botón **Compartir → Añadir a pantalla de inicio**.

La app se abre a pantalla completa y funciona sin conexión después de la primera visita.

## Tus datos y respaldos

- Todo se guarda en `localStorage` de este navegador. No hay servidor, cuentas ni analítica.
- Si borras los datos del navegador o desinstalas la app sin exportar antes, perderás el historial.
- Para respaldar: **Ajustes → Exportar respaldo**. Se descarga un archivo `fit-tracker-respaldo-AAAA-MM-DD.json`.
- Para restaurar: **Ajustes → Importar respaldo**. Se valida el archivo y se pide confirmación antes de reemplazar los datos actuales. El respaldo no incluye una sesión en curso.
- El formato del respaldo está versionado (`schemaVersion: 1`) e incluye perfil y peso corporal; los respaldos del plan anterior sin esos campos se completan con los valores por defecto.
- El perfil y el registro de peso se pueden consultar y editar en **Perfil** (`/#/perfil`).

## Desarrollo

Requisitos: Node.js 24 y pnpm 11.

```bash
pnpm install
pnpm dev       # servidor de desarrollo
pnpm test      # pruebas unitarias con Vitest
pnpm build     # compilación de producción + service worker
pnpm preview   # sirve la compilación de producción
pnpm icons     # regenera los iconos PWA a partir de scripts/generate-icons.mjs
```

### Stack

- Vite 8 + React 19 + JavaScript
- React Router 7 con `HashRouter`
- `vite-plugin-pwa` + Workbox para manifest y service worker
- `lucide-react` para iconografía
- Ilustraciones SVG propias e imágenes IA locales; el único recurso externo es el vídeo de YouTube, que solo se carga al pulsar reproducir
- Vitest para la lógica de progresión, estadísticas y almacenamiento

### Estructura

```text
fit-tracker/
├─ .github/workflows/deploy.yml   # pruebas, build y despliegue a GitHub Pages
├─ public/                        # iconos PWA, favicon y robots.txt
├─ scripts/generate-icons.mjs
├─ src/
│  ├─ assets/exercises/           # imágenes IA (WebP) de los ejercicios de Full Body
│  ├─ components/                 # UI reutilizable (guía, imagen, vídeo, gráficos, temporizador, modal…)
│  ├─ context/AppContext.jsx      # estado global y acciones
│  ├─ data/                       # ejercicios, rutinas y mapa de imágenes
│  ├─ lib/                        # progresión, estadísticas, almacenamiento y formato
│  ├─ pages/                      # Inicio, Rutinas, Biblioteca, Progreso, Perfil, Sesión, Ajustes, Entrenamiento
│  ├─ App.jsx
│  ├─ main.jsx
│  └─ styles.css
├─ index.html
├─ vite.config.js
└─ package.json
```

## Despliegue en GitHub Pages

El repositorio incluye el workflow `.github/workflows/deploy.yml`, que se ejecuta en cada push a `main` (o manualmente desde **Actions**):

1. Instala dependencias con pnpm.
2. Ejecuta `pnpm test`.
3. Construye con `pnpm build`.
4. Publica `dist` en GitHub Pages.

Para publicar desde cero:

1. Crea un repositorio público llamado `fit-tracker`.
2. Sube el proyecto a la rama `main`.
3. En **Settings → Pages**, elige **GitHub Actions** como origen si no está activado.
4. Espera a que termine el workflow **Deploy a GitHub Pages**.

La app usa rutas con hash (`/#/rutinas`) y `base: './'`, por lo que funciona en cualquier subruta de GitHub Pages.

## Alcance

Esta versión cubre el MVP con progresión, límites configurables, perfil y registro de peso corporal. No incluye cuentas, sincronización en la nube, otras medidas corporales, cuarto día de entrenamiento, modo gimnasio con máquinas ni rutinas personalizadas.

> Fit Tracker es una herramienta de registro y organización. No sustituye el consejo de un profesional de la salud o del entrenamiento. Si sientes dolor o una molestia durante un ejercicio, detente y consúltalo.
