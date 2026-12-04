# Una misión especial de Navidad

Experiencia web interactiva, responsive y en español para regalar una sorpresa navideña: portada ilustrada, historia paso a paso, tres mini juegos de acertijos, hallazgo de la llave dorada y una carta de deseos para Santa con envío real por correo desde un servidor seguro.

---

## 1. Personalización rápida

Abre el archivo [`public/config.js`](public/config.js) y reemplaza los placeholders entre comillas:

- `[NOMBRE DE ELLA]`: nombre o apodo de tu enamorada.
- `[MI NOMBRE]`: tu nombre para la firma.
- `[FECHA]`: fecha especial o Navidad (ej. `24 de diciembre de 2026`).
- `[MENSAJE PERSONAL]`: mensaje romántico que aparece al abrir la llave.
- `[LINK O ARCHIVO DE MÚSICA]`: URL directa a un `.mp3`/`.ogg` o ruta local (ej. `assets/musica.mp3`). Si se deja el placeholder, al activar la música sonará una melodía suave tipo caja de música generada en el navegador.
- `[DESCRIPCIÓN O ARCHIVO DEL DISEÑO]`: referencia de tu diseño personalizado para la carta.

### Diseño personalizado de la carta
En [`public/index.html`](public/index.html) busca el comentario:
`SECCIÓN PREPARADA PARA EL DISEÑO PERSONALIZADO DE LA CARTA` (`#letter-custom-shell`), y en [`public/styles.css`](public/styles.css) ajusta `.letter-custom-shell` y `.letter-paper` si deseas cambiar fondos, bordes o tipografía manteniendo la legibilidad en móvil.

---

## 2. Configurar el envío de correo (`.env`)

Las credenciales **nunca** se colocan en el navegador. Todo se configura en variables de entorno del servidor:

1. Copia `.env.example` a `.env`:
   ```bash
   cp .env.example .env
   ```
   *(En Windows PowerShell: `Copy-Item .env.example .env`)*
2. Edita `.env` con tus datos:
   - `RECIPIENT_EMAIL`: reemplaza `[CORREO DESTINO]` por el correo donde quieres recibir la carta.
   - `SMTP_HOST`, `SMTP_PORT`, `SMTP_SECURE`, `SMTP_USER`, `SMTP_PASS`: credenciales de tu proveedor SMTP (por ejemplo, Gmail con una **Contraseña de aplicación**, Brevo, Mailtrap o Resend SMTP).

> **Importante:** Mientras `.env` no tenga credenciales reales, el formulario mostrará un aviso claro indicando que falta configurar el correo y **no** fingirá que el envío fue exitoso.

---

## 3. Ejecutar el proyecto

Requisitos: Node.js 18 o superior.

```bash
npm install
npm start
```

Luego abre en tu navegador: `http://localhost:3000`.
# Navidad
