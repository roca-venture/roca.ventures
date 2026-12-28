# Cómo publicar un ensayo

Los ensayos se escriben en **Markdown** (`.md`). No hace falta tocar HTML: un script
convierte cada ensayo en su propia página y arma el mapa del sitio y el feed.

## Publicar uno nuevo — 3 pasos

**1) Crea el archivo del ensayo** en `ensayos/`, con un nombre en minúsculas y guiones (ese
nombre es el *slug*, la parte que aparece en la URL). Por ejemplo:

```
ensayos/la-erosion-gana-siempre.md
```

Escribe el cuerpo en Markdown. **No pongas el título dentro del .md** — el título va en el
manifiesto (paso 2). Ejemplo de contenido:

```markdown
Primer párrafo, la idea central sin rodeos.

## Un subtítulo

Más texto. Puedes usar **negritas**, *cursivas*, [enlaces](https://roca.ventures),
listas y citas:

> Una cita que respira.
```

**2) Agrega un bloque al manifiesto** `ensayos/index.json`. Ponlo **arriba del todo** (el
orden del archivo es el orden en que se muestran, del más nuevo al más viejo):

```json
{
  "slug": "la-erosion-gana-siempre",
  "titulo": "La erosión gana siempre",
  "fecha": "2026-11-14",
  "resumen": "Una frase que aparece bajo el título en la lista."
}
```

- El `slug` debe ser **idéntico** al nombre del archivo `.md` (sin la extensión).
- La `fecha` va como año-mes-día. En el sitio se muestra como "14 nov 2026".

**3) Publica** desde la carpeta del sitio:

```bash
bash _tools/publicar.sh "Nuevo ensayo: la erosion gana siempre"
```

El script genera las páginas, te muestra la lista de archivos que va a subir y pregunta
antes de publicar. En ~1–2 min el ensayo aparece en el sitio, con su propia URL:
`roca.ventures/ensayos/la-erosion-gana-siempre/`

## Borradores

Guarda los borradores en `_local/borradores/`. Esa carpeta no sale de tu máquina: no se
publica en el sitio ni se sube a GitHub (el repositorio es público, así que todo lo que
esté fuera de `_local/` lo puede leer cualquiera). Cuando un borrador esté listo, muévelo
a `ensayos/` y agrégalo al manifiesto.

## Editar o borrar

- **Editar:** cambia el `.md` (y el `titulo`/`resumen` en el manifiesto si hace falta) y publica.
- **Borrar:** quita su bloque del `index.json` y publica. El script elimina su página.

## Formato admitido (Markdown)

Encabezados `##` y `###`, párrafos, **negrita**, *cursiva*, `código`, listas con `-` o `1.`,
enlaces `[texto](url)`, citas con `>`, líneas divisorias `---`, e imágenes
`![alt](/assets/img/archivo.png)`. El estilo (tipografías, colores) se aplica solo.

## Ver el sitio en tu máquina antes de publicar

```bash
node _tools/build.mjs
python3 -m http.server 8080
```

y abre `http://localhost:8080`. Abrir los archivos con doble clic no funciona.

## Cambiar el texto de la carta

Edita `acerca.html`. El panel de la portada toma el texto de esa misma página, así que
solo hay que cambiarlo en un lugar.

## Cambiar tamaños de letra

Están todos al principio de `assets/css/sitio.css`, en las variables `--t-…`.
