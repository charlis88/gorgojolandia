# Gorgojolandia — guía para quien vaya a modificar el juego

Juego de navegador en primera persona, realista, ambientado en Caracas. Hecho para jugar en el teléfono.

- Repositorio: https://github.com/charlis88/gorgojolandia (rama `main`)
- Se publica solo con GitHub Pages al subir cambios a `main`: https://charlis88.github.io/gorgojolandia/

## Historia

- El **gorgovirus** se contagia por la comida CLAP llena de gorgojos. Los infectados se llaman **chavestias** (no "gorgojos") y todos usan boina roja.
- No se mata a nadie. Al tumbarles la boina se **desgorgorizan**. El arma principal es el mango.
- Final pensado para más adelante: la montaña de Sorte, con María Lionza y El Silbón.

## Niveles

| Página | Código | Contenido |
|---|---|---|
| `index.html` | `juego.js` | Calle de día. La Vieja Mardita del Clap |
| `mortadelo.html` | `jefe.js` | Pasillos de noche. Jefe: Comandante Mortadelo |

## Tecnología

- JavaScript puro (módulos ES). No hay compilación, npm ni servidor.
- three.js r170 para los gráficos y cannon-es para la física, ambos guardados en `lib/`.
- Los dos niveles son independientes. Cada archivo `.js` está dividido con comentarios `// ---------- nombre`.
- Al publicar un cambio, subir el número de versión en el `.html` (`jefe.js?v=1` pasa a `?v=2`), para que el teléfono no use el archivo viejo.

## Archivos que no están en el repositorio

Parte de los modelos y sonidos está en dos paquetes `.bin` alojados fuera de GitHub:

- Nivel 1, constante `EXTRA` en `juego.js`: https://d2ol7oe51mr4n9.cloudfront.net/user_31dJcK209Aiw18XJiABnIkp44YJ/761c3c44-b6a2-4aa5-a0d1-595d294ccbc5.bin
- La canción del jefe es `snd/mortadelo.mp3` y sí está en el repositorio (el `cancion.mp3` del paquete ya no se usa).
- Nivel 2, constante `PACK` en `jefe.js`: https://d2ol7oe51mr4n9.cloudfront.net/user_31dJcK209Aiw18XJiABnIkp44YJ/571a5882-a5c3-4bc4-bc01-1f9112f477d2.bin

`herramientas/paquete.py` los abre y los vuelve a armar. Para cambiar un modelo o un sonido: bajar el paquete, abrirlo, cambiar el archivo, armarlo otra vez, guardarlo en el repositorio (por ejemplo `jefe.bin`) y poner `'jefe.bin'` en la constante. El paquete pesa unos 6 MB, así que cabe en GitHub.

El paquete del nivel 2 trae: `mortadelo.glb`, `puno.glb`, las texturas `pared`, `piso`, `puerta` y `noche` (.jpg), y los sonidos `cancion`, `boom`, `derrumbe1`, `derrumbe2`, `chispas`, `noche`, `paso`, `dolor`, `risa`, `miboina`, `caida`, `arcada` y `chorro` (.mp3).

## Dónde tocar cada cosa en `jefe.js`

| Qué | Dónde |
|---|---|
| Vida del jefe | `VMAX` |
| Fuerza de mangos, piedras y botellas | `ARM` (`d` = daño, `b` = cuánto afloja la boina) |
| Fuerza de puño y patada | `BASE` |
| Letra que sale en pantalla | `LET` (segundo en que aparece, texto) |
| Segundo en que empieza la nota final | `NOTA`, y cuánto dura (`LARGO`); tienen que coincidir con `snd/mortadelo.mp3` |
| Tamaño y fuerza de la onda | funciones `onda` y `mueveOndas` |
| Aros que salen de la boca en la nota | funciones `aros` y `mueveAros` |
| Qué hace el jefe y cuándo | funciones `irA` y `piensa` |
| Pasillo, columnas, luces, objetos | funciones `mundo` y `luces` |
| Posición de la boina y de la verruga | `BOI` y `VER` |

El modelo del jefe mide 2.3 m, mira hacia +Z y trae las animaciones `caminar`, `golpe`, `patada`, `grito`, `caer`, `parar` y `cabeza`. Los huesos se llaman `Hips`, `Spine02`, `Spine01`, `Spine`, `neck`, `Head`, `LeftArm`, `LeftForeArm`, `LeftHand`, etc. La boca se abre con el volumen del audio (`uBo` en el shader).

## Cómo probar

- En la computadora: `python3 -m http.server` dentro de la carpeta y abrir `http://localhost:8000/mortadelo.html`. Abrir el archivo con doble clic no funciona.
- Ir directo a una parte del nivel 2: `#cancion`, `#nota`, `#verruga`, `#final`.
- Ir directo a una parte del nivel 1: `#telefono`, `#comida`, `#boina`, `#caida`, `#destruir`, `#vomito`, `#abrazo`.
- `?test` detiene el juego y deja `window.G` para avanzar cuadro por cuadro: `G.empieza()`, `G.paso(1/60)`, `G.pinta()`.
- Pendiente de comprobar: qué tan fluido va el nivel 2 en teléfonos reales.
