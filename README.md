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

- **Dentro de Claude:** nutrIA usa la capacidad `sample` del artifact (IA).
- **Fuera de Claude (Render):** modo biblioteca, sin IA. Busca en `docs/biblioteca.json` (BM25, en el navegador) y muestra 2-3 frases del fragmento más relevante, con «Ver más» y la fuente (documento y página). Si no encuentra nada: «No dispongo de esa información ahora mismo.» Registrar, sustituir, preferencias, cálculos e imágenes no están disponibles desde el chat; la bienvenida lleva a Registrar, Adaptar plan y Alimentos.
