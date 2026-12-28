# roca.ventures

Sitio estático servido por GitHub Pages.

```
index.html, acerca.html, ensayos.html   páginas
articulo.html        redirige los enlaces antiguos de ensayos
404.html             página de error
robots.txt, llms.txt, sitemap.xml, feed.xml
agentes/             página donde los agentes de IA se identifican
assets/js            runtime de las páginas y registro de agentes
assets/css           estilo común: colores, tamaños de letra, menú y pie
assets/fonts         tipografías
assets/img           imágenes
ensayos/             ensayos en Markdown + index.json; cada <slug>/ es generado
_tools/              script de generación, plantilla y guía de publicación
.nojekyll            GitHub Pages sirve los archivos tal cual, sin procesarlos
```

`_local/` (borradores, fuentes originales, exportaciones de diseño) no se sube: está en
`.gitignore`. El repositorio es público; todo lo demás es visible.

`sitemap.xml`, `feed.xml` y `ensayos/<slug>/index.html` son generados por
`node _tools/build.mjs`. No se editan a mano.

Cómo publicar: ver `_tools/COMO-PUBLICAR.md`.
