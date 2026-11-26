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
    url: 'https://qnonrjwvidyprijojmym.supabase.co',
    anonKey: 'sb_publishable_Pf_l9KvDVsX00AEVQmGOCg_h9G0Ij7x',
    table: 'productos',
  },
};
