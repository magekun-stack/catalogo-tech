/**
 * Configuración central de la tienda, WhatsApp y conexión opcional a Supabase.
 */
export const STORE_CONFIG = {
  name: 'TECHSTORE',
  tagline: 'Equipos y Accesorios Tech',
  currency: 'S/',
  whatsappNumber: '51952852798',
  whatsappDisplay: '952 852 798',
  cartStorageKey: 'techstore_cart_v1',
  deliveryHint: 'Entrega coordinada hoy o envío a todo el Perú',
  announcements: [
    'Envíos a todo el Perú',
    'Entrega coordinada por WhatsApp',
    'Equipos revisados y garantizados',
  ],
  supabase: {
    url: 'https://uqfcnturqvwtjdlbltgk.supabase.co',
    anonKey: 'sb_publishable_bf8_qUn4PyFtr3zUaeTyLw_hkvniUwO',
    table: 'productos',
  },
};
