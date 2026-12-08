const path = require('path');
require('dotenv').config({ path: path.join(__dirname, '.env') });
const fs = require('fs');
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

app.use(express.json({ limit: '5mb' }));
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
  const resendKey = (process.env.RESEND_API_KEY || '').trim();
  const host = (process.env.SMTP_HOST || '').trim();
  const user = (process.env.SMTP_USER || '').trim();
  const pass = (process.env.SMTP_PASS || '').trim();

  if (!recipient || recipient === '[CORREO DESTINO]') return false;
  if (resendKey && resendKey !== 're_tu_api_key') return true;
  if (!host || !user || !pass) return false;
  if (user === 'tu-correo@gmail.com' || pass === 'tu-contrasena-de-aplicacion' || pass === 're_tu_api_key') {
    return false;
  }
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
  res.json({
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
    const age = sanitizeString(body.age, 20);
    const city = sanitizeString(body.city, 80);
    const rawBehavior = sanitizeString(body.behavior, 20);
    const behavior = ['Excelente', 'Bueno', 'Regular'].includes(rawBehavior) ? rawBehavior : 'Excelente';
    const extraMessage = sanitizeString(body.extraMessage, 1500);
    const rawWishes = Array.isArray(body.wishes) ? body.wishes : [];
    const wishes = rawWishes
      .map((item) => {
        if (typeof item === 'string') {
          return { text: sanitizeString(item, 300), link: '', imageData: '' };
        }
        const text = sanitizeString(item && item.text, 300);
        const rawLink = sanitizeString(item && item.link, 500);
        const link = /^https?:\/\//i.test(rawLink) ? rawLink : '';
        const rawImg = typeof (item && item.imageData) === 'string' ? item.imageData : '';
        const imageData = /^data:image\/(png|jpeg|jpg|webp|gif);base64,[A-Za-z0-9+/=]+$/i.test(rawImg)
          ? rawImg
          : '';
        return { text, link, imageData };
      })
      .filter((w) => w.text.length > 0);

    if (wishes.length === 0) {
      return res.status(400).json({
        ok: false,
        code: 'EMPTY_LETTER',
        error: 'Tu carta está vacía. Agrega al menos un deseo antes de enviarla.',
      });
    }

    if (!isEmailProviderConfigured()) {
      console.error('EMAIL_NOT_CONFIGURED: faltan variables RECIPIENT_EMAIL/SMTP_* en el entorno.');
      return res.status(503).json({
        ok: false,
        code: 'EMAIL_NOT_CONFIGURED',
        error: 'No pudimos enviar tu carta en este momento. Inténtalo de nuevo en unos minutos.',
      });
    }

    const displayAuthor = senderName || 'Tu persona especial';
    const displayAge = age || '___';
    const displayCity = city || '________';
    const recipient = process.env.RECIPIENT_EMAIL.trim();
    const sender = (process.env.SENDER_EMAIL || '').trim() || process.env.SMTP_USER;

    const wishesText = wishes.length
      ? `Mis deseos para este año son:\n${wishes
          .map((w, i) => `${i + 1}. ${w.text}${w.link ? ` (${w.link})` : ''}`)
          .join('\n')}\n\n`
      : '';
    const extraBlock = extraMessage ? `Gracias, con cariño:\n${extraMessage}\n\n` : '';

    const textBody = `Querido Santa Claus\n\nEspero que tú, los duendes y los renos se encuentren bien en el Polo Norte, mi nombre es ${displayAuthor}.\nTengo ${displayAge} años, vivo en ${displayCity}.\nEste año mi comportamiento fue: ${behavior}.\n\n${wishesText}${extraBlock}Con cariño,\n${displayAuthor}`;

    const emailAttachments = [];

    const behaviorRowsHtml = ['Excelente', 'Bueno', 'Regular']
      .map((opt) => {
        const selected = opt === behavior;
        const dot = selected ? '◉' : '○';
        const color = selected ? '#c82333' : '#5c4b40';
        const weight = selected ? 'bold' : 'normal';
        return `<div style="margin:4px 0;font-size:15px;color:${color};font-weight:${weight};">${dot} ${opt}</div>`;
      })
      .join('');

    const wishesHtml = wishes.length
      ? `<div style="margin:10px 0 14px;">
           ${wishes
             .map((w, idx) => {
               let imgTag = '';
               if (w.imageData) {
                 const match = w.imageData.match(/^data:image\/([a-zA-Z0-9]+);base64,(.+)$/);
                 if (match) {
                   const ext = match[1].toLowerCase() === 'jpeg' ? 'jpg' : match[1].toLowerCase();
                   const cid = `wish-img-${idx}@navidad`;
                   emailAttachments.push({
                     filename: `deseo-${idx + 1}.${ext}`,
                     content: Buffer.from(match[2], 'base64'),
                     cid,
                   });
                   imgTag = `<div style="margin-top:6px;"><img src="cid:${cid}" alt="Referencia" style="max-width:140px;max-height:140px;border-radius:8px;border:1px solid #d6c5ae;display:block;" /></div>`;
                 }
               }
               const linkTag = w.link
                 ? `<div style="margin-top:4px;"><a href="${escapeHtml(
                     w.link
                   )}" target="_blank" rel="noopener noreferrer" style="color:#1a1412;font-size:13px;font-weight:bold;text-decoration:underline;">🔗 Ver referencia</a></div>`
                 : '';
               return `<div style="padding:8px 4px;border-bottom:1px solid #c9b99f;font-size:15px;color:#2c1e16;">
                 <div>✦ ${escapeHtml(w.text)}</div>
                 ${linkTag}
                 ${imgTag}
               </div>`;
             })
             .join('')}
         </div>`
      : '';

    const extraHtml = extraMessage
      ? `<div style="margin-top:10px;padding:10px 12px;border-left:3px solid #c82333;background:#fffdf8;white-space:pre-wrap;line-height:1.6;font-size:14px;color:#4a352a;">${escapeHtml(
          extraMessage
        )}</div>`
      : '';

    const htmlBody = `
      <div style="max-width:600px;margin:0 auto;padding:14px;border-radius:16px;background:repeating-linear-gradient(-45deg,#d62839,#d62839 14px,#ffffff 14px,#ffffff 28px);font-family:Georgia,'Times New Roman',serif;">
        <div style="background:#fbf5ea;border-radius:12px;padding:28px 24px;color:#2c1e16;border:1px solid #dfd1ba;">
          <table width="100%" cellpadding="0" cellspacing="0" border="0" style="margin-bottom:18px;">
            <tr>
              <td valign="top" style="text-align:left;">
                <h1 style="margin:0;color:#c82333;font-size:32px;line-height:1.08;font-weight:bold;">
                  Querido<br />Santa Claus
                </h1>
              </td>
              <td valign="top" align="right" style="text-align:right;">
                <div style="display:inline-block;width:54px;height:64px;background:#ffffff;border:3px dotted #d6c5ae;border-radius:6px;text-align:center;line-height:60px;font-size:30px;">
                  🎄
                </div>
              </td>
            </tr>
          </table>

          <p style="margin:0 0 12px;font-size:15px;line-height:1.7;color:#2c1e16;">
            Espero que tú, los duendes y los renos se encuentren bien en el Polo Norte, mi nombre es
            <strong style="color:#1a1412;border-bottom:1.5px solid #8c725a;padding:0 6px;">${escapeHtml(
              displayAuthor
            )}</strong>.
          </p>

          <p style="margin:0 0 12px;font-size:15px;line-height:1.7;color:#2c1e16;">
            Te escribo porque la navidad está cerca y me encantaría recibir algunos regalos.
          </p>

          <p style="margin:0 0 16px;font-size:15px;line-height:1.7;color:#2c1e16;">
            Tengo
            <strong style="color:#1a1412;border-bottom:1.5px solid #8c725a;padding:0 6px;">${escapeHtml(
              displayAge
            )}</strong>
            años, vivo en
            <strong style="color:#1a1412;border-bottom:1.5px solid #8c725a;padding:0 6px;">${escapeHtml(
              displayCity
            )}</strong>.
          </p>

          <div style="margin:14px 0 18px;">
            <div style="font-size:15px;font-weight:bold;color:#2c1e16;margin-bottom:6px;">
              Este año mi comportamiento fue:
            </div>
            ${behaviorRowsHtml}
          </div>

          <div style="margin:14px 0 6px;font-size:15px;font-weight:bold;color:#2c1e16;">
            Mis deseos para este año son los siguientes:
          </div>
          ${wishesHtml}

          <div style="margin-top:20px;padding-top:12px;border-top:1px dashed #c9b99f;">
            <p style="margin:0 0 6px;font-size:15px;color:#2c1e16;">
              Gracias, con cariño: <strong style="color:#1a1412;">${escapeHtml(displayAuthor)}</strong>
            </p>
            ${extraHtml}
          </div>
        </div>
      </div>
    `;

    const isResend =
      Boolean((process.env.RESEND_API_KEY || '').trim()) ||
      (process.env.SMTP_HOST || '').trim().toLowerCase() === 'smtp.resend.com';

    if (isResend) {
      const apiKey = (process.env.RESEND_API_KEY || process.env.SMTP_PASS || '').trim();
      const resendPayload = {
        from: sender || 'onboarding@resend.dev',
        to: [recipient],
        subject: `Carta de Navidad de ${displayAuthor}`,
        text: textBody,
        html: htmlBody,
      };
      if (emailAttachments.length > 0) {
        resendPayload.attachments = emailAttachments.map((a) => ({
          filename: a.filename,
          content: a.content.toString('base64'),
          content_id: a.cid,
        }));
      }

      const resendRes = await fetch('https://api.resend.com/emails', {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${apiKey}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(resendPayload),
      });

      const resendData = await resendRes.json().catch(() => ({}));
      if (!resendRes.ok || !resendData.id) {
        throw new Error(resendData.message || `Resend respondió con estado ${resendRes.status}`);
      }
    } else {
      const transporter = nodemailer.createTransport({
        host: process.env.SMTP_HOST,
        port: Number(process.env.SMTP_PORT) || 465,
        secure: String(process.env.SMTP_SECURE || 'true').toLowerCase() === 'true',
        auth: {
          user: process.env.SMTP_USER,
          pass: process.env.SMTP_PASS,
        },
      });

      const info = await transporter.sendMail({
        from: sender,
        to: recipient,
        subject: `Carta de Navidad de ${displayAuthor}`,
        text: textBody,
        html: htmlBody,
        attachments: emailAttachments,
      });

      if (!info || !info.messageId) {
        throw new Error('El proveedor no confirmó el envío.');
      }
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
