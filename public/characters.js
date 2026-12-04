(() => {
  'use strict';

  const CHARACTER_META = {
    snoopy: {
      name: 'Snoopy',
      svg: `<svg viewBox="0 0 100 100" aria-hidden="true">
        <circle cx="50" cy="54" r="32" fill="#FFFDF8" stroke="#222" stroke-width="2.5"/>
        <ellipse cx="26" cy="56" rx="10" ry="18" fill="#1E1E24" transform="rotate(12 26 56)"/>
        <ellipse cx="74" cy="56" rx="10" ry="18" fill="#1E1E24" transform="rotate(-12 74 56)"/>
        <circle cx="40" cy="48" r="3.5" fill="#1E1E24"/>
        <circle cx="60" cy="48" r="3.5" fill="#1E1E24"/>
        <ellipse cx="50" cy="58" rx="6" ry="4.5" fill="#1E1E24"/>
        <path d="M40 68 Q50 76 60 68" stroke="#1E1E24" stroke-width="2.5" fill="none" stroke-linecap="round"/>
        <path d="M24 34 L50 10 L76 34 Z" fill="#C62828"/>
        <rect x="22" y="31" width="56" height="8" rx="4" fill="#FFF"/>
        <circle cx="50" cy="10" r="6" fill="#FFF"/>
        <path d="M30 82 Q50 90 70 82" stroke="#C62828" stroke-width="8" stroke-linecap="round"/>
      </svg>`,
    },
    rosita: {
      name: 'Rosita Fresita',
      svg: `<svg viewBox="0 0 100 100" aria-hidden="true">
        <circle cx="50" cy="56" r="28" fill="#FFE0CC"/>
        <path d="M22 50 Q26 22 50 22 Q74 22 78 50 Q70 36 50 38 Q30 36 22 50 Z" fill="#FF7799"/>
        <path d="M20 38 Q50 6 80 38 Q50 46 20 38 Z" fill="#E91E63"/>
        <circle cx="38" cy="28" r="2" fill="#FFF59D"/>
        <circle cx="52" cy="20" r="2" fill="#FFF59D"/>
        <circle cx="64" cy="30" r="2" fill="#FFF59D"/>
        <circle cx="40" cy="56" r="3.5" fill="#3E2723"/>
        <circle cx="60" cy="56" r="3.5" fill="#3E2723"/>
        <circle cx="34" cy="63" r="4.5" fill="#FF8A80" opacity="0.7"/>
        <circle cx="66" cy="63" r="4.5" fill="#FF8A80" opacity="0.7"/>
        <path d="M43 66 Q50 73 57 66" stroke="#C2185B" stroke-width="2.5" fill="none" stroke-linecap="round"/>
        <circle cx="50" cy="11" r="6" fill="#FFF"/>
      </svg>`,
    },
    chopper: {
      name: 'Chopper',
      svg: `<svg viewBox="0 0 100 100" aria-hidden="true">
        <path d="M22 36 L14 14 M20 26 L28 18" stroke="#6D4C41" stroke-width="4.5" stroke-linecap="round"/>
        <path d="M78 36 L86 14 M80 26 L72 18" stroke="#6D4C41" stroke-width="4.5" stroke-linecap="round"/>
        <circle cx="50" cy="58" r="27" fill="#C68B59"/>
        <ellipse cx="50" cy="66" rx="16" ry="12" fill="#E6B89C"/>
        <rect x="24" y="20" width="52" height="24" rx="10" fill="#F06292"/>
        <rect x="18" y="38" width="64" height="8" rx="4" fill="#F48FB1"/>
        <path d="M46 26 H54 M50 22 V30" stroke="#FFF" stroke-width="3.5" stroke-linecap="round"/>
        <circle cx="39" cy="56" r="3.5" fill="#222"/>
        <circle cx="61" cy="56" r="3.5" fill="#222"/>
        <ellipse cx="50" cy="63" rx="5.5" ry="4" fill="#29B6F6"/>
        <path d="M44 71 Q50 76 56 71" stroke="#4E342E" stroke-width="2.2" fill="none" stroke-linecap="round"/>
      </svg>`,
    },
    grinch: {
      name: 'El Grinch',
      svg: `<svg viewBox="0 0 100 100" aria-hidden="true">
        <circle cx="50" cy="56" r="28" fill="#68B833"/>
        <path d="M32 45 L44 50 M68 45 L56 50" stroke="#1B4D12" stroke-width="3" stroke-linecap="round"/>
        <ellipse cx="39" cy="52" rx="4.5" ry="3.5" fill="#FFEE58"/>
        <ellipse cx="61" cy="52" rx="4.5" ry="3.5" fill="#FFEE58"/>
        <circle cx="39" cy="52" r="1.8" fill="#1B4D12"/>
        <circle cx="61" cy="52" r="1.8" fill="#1B4D12"/>
        <path d="M34 66 Q50 78 66 64" stroke="#1B4D12" stroke-width="3" fill="none" stroke-linecap="round"/>
        <path d="M24 36 L52 10 L76 36 Z" fill="#C62828"/>
        <rect x="22" y="33" width="56" height="8" rx="4" fill="#FFF"/>
        <circle cx="52" cy="10" r="6" fill="#FFF"/>
      </svg>`,
    },
    terrifier: {
      name: 'Art Navideño',
      svg: `<svg viewBox="0 0 100 100" aria-hidden="true">
        <circle cx="50" cy="56" r="28" fill="#F7F7FA" stroke="#222" stroke-width="2.5"/>
        <circle cx="39" cy="52" r="6" fill="#1E1E24"/>
        <circle cx="61" cy="52" r="6" fill="#1E1E24"/>
        <circle cx="39" cy="51" r="2.2" fill="#FFF"/>
        <circle cx="61" cy="51" r="2.2" fill="#FFF"/>
        <polygon points="50,55 46,62 54,62" fill="#1E1E24"/>
        <path d="M35 67 Q50 78 65 67" stroke="#C62828" stroke-width="3" fill="none" stroke-linecap="round"/>
        <circle cx="33" cy="62" r="4" fill="#FF8A80" opacity="0.6"/>
        <circle cx="67" cy="62" r="4" fill="#FF8A80" opacity="0.6"/>
        <path d="M26 36 L50 10 L74 36 Z" fill="#C62828"/>
        <rect x="24" y="33" width="52" height="8" rx="4" fill="#FFF"/>
        <circle cx="50" cy="10" r="6" fill="#FFF"/>
      </svg>`,
    },
  };

  function renderCharacterSlots() {
    const cfg = (window.NAVIDAD_CONFIG && window.NAVIDAD_CONFIG.personajes) || {};
    document.querySelectorAll('[data-character]').forEach((slot) => {
      const id = slot.getAttribute('data-character');
      const meta = CHARACTER_META[id];
      if (!meta) return;

      const customSrc = cfg[id];
      slot.innerHTML = '';

      if (customSrc) {
        const img = document.createElement('img');
        img.src = customSrc;
        img.alt = meta.name;
        img.referrerPolicy = 'no-referrer';
        img.className = 'char-avatar__img';
        img.onerror = () => {
          slot.innerHTML = meta.svg;
        };
        slot.appendChild(img);
      } else {
        slot.innerHTML = meta.svg;
      }

      if (!slot.hasAttribute('data-no-label')) {
        const badge = document.createElement('span');
        badge.className = 'char-avatar__name';
        badge.textContent = meta.name;
        slot.appendChild(badge);
      }
    });
  }

  window.renderCharacterSlots = renderCharacterSlots;
})();
