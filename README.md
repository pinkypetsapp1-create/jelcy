# Jelcy

Prototipo interactivo (móvil) de **Jelcy**, web/app de nutrición adaptativa.
«Tu nutrición, a tu ritmo».

> Todos los datos de ejemplo (alimentos, planes, recetas, conversaciones) son ficticios.

## Ejecutar en local

Es un sitio estático, sin compilación. Sirve la carpeta con cualquier servidor:

```bash
python3 -m http.server 8000
# abre http://localhost:8000
```

## Publicar en Render

El archivo `render.yaml` define un **Static Site**. En Render: *New › Blueprint* y elige este repositorio.

## nutrIA (chat)

Dentro de Claude, nutrIA usa la capacidad `sample` del artifact. Fuera de Claude esa capacidad no existe y el chat muestra un aviso; el resto de la app funciona igual.
