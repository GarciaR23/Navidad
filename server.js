require('dotenv').config();
const fs = require('fs');
const path = require('path');
const express = require('express');
const helmet = require('helmet');
const rateLimit = require('express-rate-limit');
const nodemailer = require('nodemailer');

const app = express();
const PORT = Number(process.env.PORT) || 3000;

app.use(
  helmet({
    contentSecurityPolicy: {
      directives: {
        defaultSrc: ["'self'"],
        styleSrc: ["'self'", "'unsafe-inline'", 'https://fonts.googleapis.com'],
        fontSrc: ["'self'", 'https://fonts.gstatic.com'],
        imgSrc: ["'self'", 'data:', 'https:'],
        mediaSrc: ["'self'", 'https:', 'data:'],
        scriptSrc: ["'self'"],
      },
    },
  })
);

app.use(express.json({ limit: '50kb' }));
app.use(express.static(path.join(__dirname, 'public')));

const letterLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 8,
  standardHeaders: true,
  legacyHeaders: false,
  message: {
    ok: false,
    code: 'RATE_LIMIT',
    error: 'Has intentado enviar demasiadas veces en poco tiempo. Espera unos minutos e inténtalo de nuevo.',
  },
});

function isEmailProviderConfigured() {
  const recipient = (process.env.RECIPIENT_EMAIL || '').trim();
  const host = (process.env.SMTP_HOST || '').trim();
  const user = (process.env.SMTP_USER || '').trim();
  const pass = (process.env.SMTP_PASS || '').trim();

  if (!recipient || recipient === '[CORREO DESTINO]') return false;
  if (!host || !user || !pass) return false;
  if (user === 'tu-correo@gmail.com' || pass === 'tu-contrasena-de-aplicacion') return false;
  return true;
}

function escapeHtml(text) {
  return String(text)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function sanitizeString(value, maxLength) {
  if (typeof value !== 'string') return '';
  return value.trim().slice(0, maxLength);
}

app.get('/api/public-config', (_req, res) => {
  const recipient = (process.env.RECIPIENT_EMAIL || '').trim() || '[CORREO DESTINO]';
  res.json({
    recipientEmailDisplay: recipient,
    emailConfigured: isEmailProviderConfigured(),
  });
});

app.get('/api/videos', (_req, res) => {
  const videosDir = path.join(__dirname, 'public', 'videos');
  const allowedExt = new Set(['.mp4', '.webm', '.mov', '.ogg']);
  try {
    const files = fs
      .readdirSync(videosDir)
      .filter((file) => allowedExt.has(path.extname(file).toLowerCase()))
      .sort()
      .map((file) => `videos/${encodeURIComponent(file)}`);
    res.json({ videos: files });
  } catch {
    res.json({ videos: [] });
  }
});

app.post('/api/send-letter', letterLimiter, async (req, res) => {
  try {
    const body = req.body || {};

    // Protección básica anti-spam (honeypot)
    if (typeof body.honey === 'string' && body.honey.trim().length > 0) {
      return res.status(400).json({
        ok: false,
        code: 'SPAM_DETECTED',
        error: 'No se pudo procesar el envío.',
      });
    }

    if (body.consent !== true) {
      return res.status(400).json({
        ok: false,
        code: 'CONSENT_REQUIRED',
        error: 'Debes marcar la casilla de consentimiento antes de enviar tu carta.',
      });
    }

    const senderName = sanitizeString(body.senderName, 100);
    const freeText = sanitizeString(body.freeText, 4000);
    const extraMessage = sanitizeString(body.extraMessage, 1500);
    const rawWishes = Array.isArray(body.wishes) ? body.wishes : [];
    const wishes = rawWishes
      .map((w) => sanitizeString(w, 300))
      .filter((w) => w.length > 0)
      .slice(0, 30);

    if (wishes.length === 0 && freeText.length === 0) {
      return res.status(400).json({
        ok: false,
        code: 'EMPTY_LETTER',
        error: 'Tu carta está vacía. Agrega al menos un deseo o escribe un mensaje.',
      });
    }

    if (!isEmailProviderConfigured()) {
      return res.status(503).json({
        ok: false,
        code: 'EMAIL_NOT_CONFIGURED',
        error:
          'El servicio de correo aún no está configurado en el servidor. Revisa el archivo .env siguiendo la guía README.',
      });
    }

    const transporter = nodemailer.createTransport({
      host: process.env.SMTP_HOST,
      port: Number(process.env.SMTP_PORT) || 465,
      secure: String(process.env.SMTP_SECURE || 'true').toLowerCase() === 'true',
      auth: {
        user: process.env.SMTP_USER,
        pass: process.env.SMTP_PASS,
      },
    });

    const displayAuthor = senderName || 'Tu persona especial';
    const recipient = process.env.RECIPIENT_EMAIL.trim();
    const sender = (process.env.SENDER_EMAIL || '').trim() || process.env.SMTP_USER;

    const wishesText = wishes.length
      ? `Lista de deseos:\n${wishes.map((w, i) => `${i + 1}. ${w}`).join('\n')}\n\n`
      : '';
    const freeTextBlock = freeText ? `Carta:\n${freeText}\n\n` : '';
    const extraBlock = extraMessage ? `Mensaje adicional:\n${extraMessage}\n\n` : '';

    const textBody = `¡Nueva carta de deseos para Santa!\nDe: ${displayAuthor}\n\n${wishesText}${freeTextBlock}${extraBlock}Enviado desde Misión Navidad.`;

    const wishesHtml = wishes.length
      ? `<h3 style="color:#8b1e24;margin:16px 0 8px;">Lista de deseos</h3>
         <ul style="padding-left:20px;margin:0 0 16px;">${wishes
           .map((w) => `<li style="margin-bottom:6px;">${escapeHtml(w)}</li>`)
           .join('')}</ul>`
      : '';

    const freeHtml = freeText
      ? `<h3 style="color:#8b1e24;margin:16px 0 8px;">Carta para Santa</h3>
         <p style="white-space:pre-wrap;line-height:1.6;margin:0 0 16px;">${escapeHtml(freeText)}</p>`
      : '';

    const extraHtml = extraMessage
      ? `<h3 style="color:#8b1e24;margin:16px 0 8px;">Posdata / Mensaje adicional</h3>
         <p style="white-space:pre-wrap;line-height:1.6;margin:0;">${escapeHtml(extraMessage)}</p>`
      : '';

    const htmlBody = `
      <div style="font-family:Georgia,serif;max-width:600px;margin:0 auto;padding:24px;background:#fdf8ef;border:2px solid #d4af37;border-radius:12px;color:#2c1e16;">
        <h2 style="margin-top:0;color:#8b1e24;text-align:center;">Carta de deseos para Santa</h2>
        <p style="text-align:center;color:#6b5244;margin-bottom:24px;">De: <strong>${escapeHtml(displayAuthor)}</strong></p>
        ${wishesHtml}
        ${freeHtml}
        ${extraHtml}
        <hr style="border:none;border-top:1px solid #e5d5b5;margin:24px 0 12px;" />
        <p style="font-size:12px;color:#8a7263;text-align:center;margin:0;">Enviado con cariño desde Misión Navidad</p>
      </div>
    `;

    const info = await transporter.sendMail({
      from: sender,
      to: recipient,
      subject: `Carta de Navidad de ${displayAuthor}`,
      text: textBody,
      html: htmlBody,
    });

    if (!info || !info.messageId) {
      throw new Error('El proveedor no confirmó el envío.');
    }

    return res.json({
      ok: true,
      message: '¡Tu carta ya va camino al Polo Norte!',
    });
  } catch (err) {
    console.error('Error al enviar carta:', err.message);
    return res.status(502).json({
      ok: false,
      code: 'SEND_FAILED',
      error: 'No pudimos enviar tu carta en este momento. Tu texto sigue guardado; puedes intentarlo de nuevo.',
    });
  }
});

app.get('*', (_req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'index.html'));
});

app.listen(PORT, () => {
  console.log(`Servidor Misión Navidad escuchando en http://localhost:${PORT}`);
});
