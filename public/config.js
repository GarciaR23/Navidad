/**
 * CONFIGURACIÓN PERSONALIZABLE DE LA EXPERIENCIA NAVIDEÑA
 * ------------------------------------------------------
 * Edita los valores entre comillas para personalizar nombres, fecha,
 * mensaje especial, música y las imágenes de los personajes.
 *
 * Si colocas imágenes propias en `public/assets/characters/` (por ejemplo
 * `snoopy.png`, `grinch.png`, `chopper.png`, `rosita.png`, `terrifier.png`),
 * aparecerán automáticamente en lugar de las ilustraciones SVG incluidas.
 */
window.NAVIDAD_CONFIG = {
  nombreElla: 'Dianita',
  miNombre: '[MI NOMBRE]',
  fecha: '07/12/2026',
  // Fecha y hora exacta en que se desbloquea la aventura (lunes 07 de diciembre al mediodía)
  // Tip: pon `modoVistaPreviaSegundaParte: true` mientras editas la segunda parte (luego déjalo en `false`)
  // o abre ?preview=1 en la URL. Para probar la animación de "Casi pero todavía hay que esperar", abre ?test-zero=1
  modoVistaPreviaSegundaParte: false,
  fechaPrimeraEtapa: '2026-12-06T12:00:00',
  fechaDesbloqueo: '2026-12-07T12:00:00',
  aniversarioTexto: '2 años, 5 meses',
  mensajePersonal:
    'Feliz mes, Dianita (2 años y 5 meses juntos). Gracias por llenar mis días de magia, risas y amor. Ahora escribe tu carta para Santa ♥',

  // Música de fondo desactivada
  musicaUrl: '',

  // Video de entrada que se reproduce antes de pasar al contador
  introVideo: 'videos/sorpresa.mp4',

  // Videos de fondo en `public/videos/` (para funcionar 100% desde frontend / hosting estático)
  videos: [
    'videos/gatito.mp4',
    'videos/navidad.mp4',
    'videos/perro.mp4',
    'videos/perro01.mp4',
    'videos/pitufo.mp4',
  ],

  // Referencia o archivo del diseño personalizado de la carta
  disenoCartaReferencia: '[DESCRIPCIÓN O ARCHIVO DEL DISEÑO]',

  // Imágenes de personajes: puedes usar URLs de internet o archivos locales en `public/imagenes/`
  // Ejemplo local: snoopy: 'imagenes/snoopy.png'
  personajes: {
    snoopy: 'https://static.wikia.nocookie.net/peanuts/images/3/32/Snoopy_dips.png/revision/latest/scale-to-width-down/209?cb=20251015185402',
    rosita: 'https://static.wikia.nocookie.net/strawberryshortcake/images/4/4e/Strawberry_Shortcake_01.png/revision/latest/scale-to-width-down/261?cb=20251221041933',
    chopper: 'https://static.wikia.nocookie.net/onepiece/images/a/af/Tony_Tony_Chopper_Anime_Post_Timeskip_Infobox.png/revision/latest/scale-to-width-down/234?cb=20240720150824',
    grinch: 'https://static.wikia.nocookie.net/seuss/images/c/c4/The_grinch_red.jpg/revision/latest/scale-to-width-down/300?cb=20191220194550',
    terrifier: 'https://static.wikia.nocookie.net/terrifier/images/9/9f/T3_7627.jpeg/revision/latest/scale-to-width-down/200?cb=20240616210813',
  },
};
