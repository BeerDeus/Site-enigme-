// Icônes SVG maison — trait encre, style dossier d'enquête. viewBox 24x24.
const P = {
  loupe: `<circle cx="10" cy="10" r="6.2"/><path d="M14.6 14.6 20.5 20.5"/><path d="M7.2 8.2a3.4 3.4 0 0 1 3-2.2"/>`,
  empreinte: `<path d="M6.5 7.8A7 7 0 0 1 18 9.5"/><path d="M5 12.5a7.5 7.5 0 0 0 .6 3"/><path d="M8.3 19.2C7.4 17.5 7 15.6 7.3 13.2a4.8 4.8 0 0 1 9.5.6c.2 2-.1 3.6-.7 5.1"/><path d="M10.6 20.3c-.9-1.9-1.2-4-.9-6.5a2.3 2.3 0 0 1 4.6.4c.1 2.2-.3 4.1-1 5.8"/><path d="M12 14v3.4"/><path d="M8.8 4.3a8.6 8.6 0 0 1 6.6.1"/><path d="M19.2 13.3c0 1.2-.1 2.3-.4 3.3"/>`,
  cadenas: `<rect x="4.5" y="10.5" width="15" height="10" rx="1.5"/><path d="M8 10.5V7.5a4 4 0 0 1 8 0v3"/><circle cx="12" cy="15" r="1.4"/><path d="M12 16.4v2"/>`,
  cle: `<circle cx="7.5" cy="12" r="3.8"/><path d="M11.3 12h9.2M17.5 12v3M20.5 12v2.2"/><circle cx="7.5" cy="12" r="1.2"/>`,
  oeil: `<path d="M2.5 12s3.5-6.2 9.5-6.2S21.5 12 21.5 12s-3.5 6.2-9.5 6.2S2.5 12 2.5 12Z"/><circle cx="12" cy="12" r="3"/><circle cx="12.8" cy="11.2" r=".7" fill="currentColor"/>`,
  horloge: `<circle cx="12" cy="12" r="8.5"/><path d="M12 7v5.3l3.4 2.1"/><path d="M12 3.5v1.2M20.5 12h-1.2M12 20.5v-1.2M3.5 12h1.2"/>`,
  sablier: `<path d="M6.5 3.5h11M6.5 20.5h11"/><path d="M7.5 3.5c0 4.5 4.5 5.5 4.5 8.5s-4.5 4-4.5 8.5M16.5 3.5c0 4.5-4.5 5.5-4.5 8.5s4.5 4 4.5 8.5"/><path d="M9.5 18.5 12 16l2.5 2.5Z" fill="currentColor"/>`,
  dossier: `<path d="M3 6.5A1.5 1.5 0 0 1 4.5 5h4.2l2 2.2h8.8A1.5 1.5 0 0 1 21 8.7v9.8a1.5 1.5 0 0 1-1.5 1.5h-15A1.5 1.5 0 0 1 3 18.5Z"/><path d="M3 10h18"/><path d="M7 14h6M7 16.5h4"/>`,
  piece: `<circle cx="12" cy="12" r="8.5"/><circle cx="12" cy="12" r="6.3" stroke-dasharray="1.2 1.6"/><path d="M14 9.3a2.8 2.8 0 1 0 0 5.4M8.6 11.2h4.2M8.6 12.9h4.2"/>`,
  tampon: `<path d="M9 3.8h6l-1 6.2h-4Z"/><path d="M5 13.5a3 3 0 0 1 3-3h8a3 3 0 0 1 3 3v1.5H5Z"/><path d="M4 18h16M6 20.5h12"/>`,
  roue: `<circle cx="12" cy="12" r="8.5"/><circle cx="12" cy="12" r="4.5"/><path d="M12 3.5v4M12 16.5v4M3.5 12h4M16.5 12h4M6 6l2.8 2.8M15.2 15.2 18 18M18 6l-2.8 2.8M8.8 15.2 6 18"/>`,
  puzzle: `<path d="M4 8h4a2 2 0 1 1 4 0h4v4a2 2 0 1 1 0 4v4h-4a2 2 0 1 0-4 0H4v-4a2 2 0 1 0 0-4Z"/>`,
  cible: `<circle cx="12" cy="12" r="8.5"/><circle cx="12" cy="12" r="5"/><circle cx="12" cy="12" r="1.4" fill="currentColor"/><path d="M12 1.5v4M12 18.5v4M1.5 12h4M18.5 12h4"/>`,
  pas: `<path d="M7.2 3.5c1.8 0 2.6 2 2.4 4.4-.2 2.1-1.1 3.6-2.6 3.6S4.6 10 4.8 7.8C5 5.4 5.6 3.5 7.2 3.5Z"/><path d="M5.3 13.3h3.4v1.4a1.7 1.7 0 0 1-3.4 0Z"/><path d="M16.8 8.5c1.6 0 2.2 1.9 2.4 4.3.2 2.2-.9 3.7-2.4 3.7s-2.4-1.5-2.6-3.6c-.2-2.4.6-4.4 2.6-4.4Z"/><path d="M15.3 18.3h3.4v1.4a1.7 1.7 0 0 1-3.4 0Z"/>`,
  labyrinthe: `<rect x="3.5" y="3.5" width="17" height="17" rx="1"/><path d="M3.5 8.5h6M14 3.5v5h3M7 12h10v5M7 12v5h6M10.5 20.5V17"/>`,
  question: `<path d="M8.8 8.6a3.3 3.3 0 1 1 4.7 3c-1 .5-1.5 1.2-1.5 2.4v.5"/><circle cx="12" cy="18" r=".9" fill="currentColor"/><circle cx="12" cy="12" r="9"/>`,
  lampe: `<path d="M8 3.5h8l3 7H5Z"/><path d="M12 10.5v2"/><path d="M8.5 14.5 6 20.5M15.5 14.5l2.5 6M12 14.5v6"/><path d="M9 14.5h6"/>`,
  calendrier: `<rect x="3.5" y="5" width="17" height="15.5" rx="1.5"/><path d="M3.5 9.5h17M8 3v4M16 3v4"/><path d="M7.5 13h2M11 13h2M14.5 13h2M7.5 16.5h2M11 16.5h2"/>`,
  enveloppe: `<rect x="3" y="6" width="18" height="12.5" rx="1.2"/><path d="m3.5 7 8.5 6.5L20.5 7"/><circle cx="12" cy="15.5" r="1.6"/>`,
  check: `<path d="M4.5 12.5 9.5 17.5 19.5 6.5"/>`,
  croix: `<path d="M6 6l12 12M18 6 6 18"/>`,
  retour: `<path d="M14.5 5.5 8 12l6.5 6.5"/>`,
  suivant: `<path d="M9.5 5.5 16 12l-6.5 6.5"/>`,
  son: `<path d="M4 9.5h3.5L12 5.5v13l-4.5-4H4Z"/><path d="M15.5 9a4 4 0 0 1 0 6M18 6.5a7.5 7.5 0 0 1 0 11"/>`,
  muet: `<path d="M4 9.5h3.5L12 5.5v13l-4.5-4H4Z"/><path d="m16 9.5 5 5M21 9.5l-5 5"/>`,
  etoile: `<path d="m12 3.5 2.4 5.6 6.1.5-4.6 4 1.4 6-5.3-3.2-5.3 3.2 1.4-6-4.6-4 6.1-.5Z"/>`,
  coffre: `<rect x="3.5" y="4.5" width="17" height="15" rx="1.5"/><circle cx="12" cy="12" r="3.6"/><path d="M12 8.4v1.2M12 14.4v1.2M8.4 12h1.2M14.4 12h1.2"/><path d="M5.5 19.5v1.5M18.5 19.5v1.5M20.5 9v6"/>`,
  engrenage: `<circle cx="12" cy="12" r="3"/><path d="M12 2.8 13.4 5a7.2 7.2 0 0 1 2.3 1l2.5-.7 1.5 2.6-1.8 1.8a7 7 0 0 1 0 2.6l1.8 1.8-1.5 2.6-2.5-.7a7.2 7.2 0 0 1-2.3 1L12 21.2 10.6 19a7.2 7.2 0 0 1-2.3-1l-2.5.7-1.5-2.6 1.8-1.8a7 7 0 0 1 0-2.6L4.3 9.9l1.5-2.6 2.5.7a7.2 7.2 0 0 1 2.3-1Z"/>`,
  eclair: `<path d="M13.5 2.5 5.5 13.5h6l-1 8 8-11h-6Z"/>`,
  registre: `<path d="M5 3.5h12.5a1.5 1.5 0 0 1 1.5 1.5v14.5a1.5 1.5 0 0 1-1.5 1.5H5Z"/><path d="M8 3.5v17"/><path d="M11 8h5M11 11h5M11 14h3"/>`,
  lettres: `<rect x="3" y="7" width="5.5" height="6.5" rx=".8"/><rect x="9.3" y="5" width="5.5" height="6.5" rx=".8" transform="rotate(8 12 8)"/><rect x="15.5" y="9" width="5.5" height="6.5" rx=".8"/><path d="M5 11.5l.8-2.8.8 2.8M17.5 11h1.5a.8.8 0 0 1 0 1.6h-1.5v1.4"/><path d="M4 18.5h16"/>`,
  polygraphe: `<rect x="3.5" y="5.5" width="17" height="13" rx="1.2"/><path d="M5.5 13h2.5l1.5-4 2.5 7 2-5 1.3 2h3.2"/>`,
  clavier: `<rect x="5" y="2.5" width="14" height="19" rx="2"/><circle cx="9" cy="8" r="1.2"/><circle cx="12" cy="8" r="1.2"/><circle cx="15" cy="8" r="1.2"/><circle cx="9" cy="12" r="1.2"/><circle cx="12" cy="12" r="1.2"/><circle cx="15" cy="12" r="1.2"/><circle cx="9" cy="16" r="1.2"/><circle cx="12" cy="16" r="1.2"/><circle cx="15" cy="16" r="1.2"/>`,
  crochet: `<path d="M3.5 18.5 14 8"/><path d="M14 8c1.5-1.5 3.2-1 3.8-.2.6.7.6 2-.8 3.2l-1.5 1.2"/><path d="M5.5 20.5 3.5 18.5M7.8 18.2 5.7 16.2"/>`,
  projecteur: `<path d="M12 3 4 21h16Z" opacity=".35"/><circle cx="12" cy="3.5" r="1.5"/><path d="M8.5 15.5a3.5 2 0 0 0 7 0"/><circle cx="12" cy="11" r="1.6"/>`,
  appareil: `<path d="M3.5 8a1.5 1.5 0 0 1 1.5-1.5h2.8l1.5-2h5.4l1.5 2H19A1.5 1.5 0 0 1 20.5 8v10A1.5 1.5 0 0 1 19 19.5H5A1.5 1.5 0 0 1 3.5 18Z"/><circle cx="12" cy="13" r="3.8"/><circle cx="12" cy="13" r="1.6"/>`,
  intrus: `<circle cx="6.5" cy="6.5" r="2.5"/><circle cx="17.5" cy="6.5" r="2.5"/><circle cx="6.5" cy="17.5" r="2.5"/><rect x="15" y="15" width="5" height="5" rx=".6"/><path d="M12 3v18M3 12h18" stroke-dasharray="1.5 2"/>`,
  pellicule: `<rect x="3" y="5" width="18" height="14" rx="1.2"/><path d="M3 8.5h18M3 15.5h18M8 8.5v7M16 8.5v7"/><path d="M5 6.8h1M9 6.8h1M13 6.8h1M17 6.8h1M5 17.2h1M9 17.2h1M13 17.2h1M17 17.2h1"/>`,
  plume: `<path d="M20 4c-6 0-11.5 4-13 12l-2 4.5"/><path d="M20 4c-.5 5-3.5 9.5-9 11h-4"/><path d="M11 10.5h5"/>`,
  coeur: `<path d="M12 19.5S4 14.8 4 9.2A4.2 4.2 0 0 1 12 7a4.2 4.2 0 0 1 8 2.2c0 5.6-8 10.3-8 10.3Z"/>`,
  rafraichir: `<path d="M19.5 8.5A8 8 0 0 0 5 7.5M4.5 15.5A8 8 0 0 0 19 16.5"/><path d="M5 3.5v4h4M19 20.5v-4h-4"/>`,
  sortie: `<path d="M14 4.5h4.5a1.5 1.5 0 0 1 1.5 1.5v12a1.5 1.5 0 0 1-1.5 1.5H14"/><path d="M10 8.5 6.5 12l3.5 3.5M6.5 12H15"/>`,
  trophee: `<path d="M7.5 4h9v5a4.5 4.5 0 0 1-9 0Z"/><path d="M7.5 6H4.5a3 3 0 0 0 3 4M16.5 6h3a3 3 0 0 1-3 4"/><path d="M12 13.5v3M8.5 20h7l-1-3.5h-5Z"/>`,
  partage: `<path d="M8 9H6.5A1.5 1.5 0 0 0 5 10.5v9A1.5 1.5 0 0 0 6.5 21h11a1.5 1.5 0 0 0 1.5-1.5v-9A1.5 1.5 0 0 0 17.5 9H16"/><path d="M12 14V3M8.5 6.5 12 3l3.5 3.5"/>`,
  ajout: `<rect x="4" y="4" width="16" height="16" rx="3"/><path d="M12 8v8M8 12h8"/>`,
  google: `<path d="M20 12.2c0-.6-.1-1.1-.2-1.7H12v3.3h4.5a3.9 3.9 0 0 1-1.7 2.5v2h2.7C19 16.9 20 14.8 20 12.2Z"/><path d="M12 20.5c2.3 0 4.2-.8 5.5-2.1l-2.7-2a5 5 0 0 1-7.5-2.7H4.6v2.1A8.5 8.5 0 0 0 12 20.5Z"/><path d="M7.3 13.7a5 5 0 0 1 0-3.4V8.2H4.6a8.5 8.5 0 0 0 0 7.6Z"/><path d="M12 7.4c1.3 0 2.4.4 3.3 1.3l2.4-2.4A8.4 8.4 0 0 0 4.6 8.2l2.7 2.1A5 5 0 0 1 12 7.4Z"/>`,
};

export function icon(name, cls = "") {
  const span = document.createElement("span");
  span.className = "ico " + cls;
  span.innerHTML = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${P[name] || P.question}</svg>`;
  return span;
}

export function iconSvg(name) {
  return `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${P[name] || P.question}</svg>`;
}

export const ICON_NAMES = Object.keys(P);
