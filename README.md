# Matriz de Eisenhower

Aplicación web interactiva **mobile-first** y **PWA** para gestionar tareas según la Matriz de Eisenhower, con diseño *flat*, modo oscuro, contextos separados (`Laboral`, `Estudiantil`, `Personal`, `Ocio`), límite mensual de 15 tareas por cuadrante, hoja de cálculo validada exportable a Excel (`.xls`), Modo Enfoque, Calendario integrado, Bóveda de Descanso y respaldo JSON.

## Desarrollo local

```bash
npm install
npm run dev
```

En Windows también podés iniciarlo haciendo doble clic en `dev.bat`.

## Despliegue en GitHub Pages

El repositorio incluye el flujo automático `.github/workflows/deploy.yml`.  
Para activar la URL pública:

1. En GitHub, entra a **Settings → Pages**.
2. En **Build and deployment → Source**, selecciona **GitHub Actions**.
3. Al hacer push a `main`, la app quedará publicada en `https://alejoezequiel99.github.io/proyecto-eisenhower/`.
