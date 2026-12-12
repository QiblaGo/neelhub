// Company ki buniyadi maloomat. Backend ki /api/site bhi yahi deti hai;
// yeh copy is liye hai ke header/footer foran dikhein.
export const SITE = {
  brand: 'NeelHub',
  legalName: 'NEELHUB (SMC-PRIVATE) LIMITED',
  tagline: 'General Order Suppliers & Traders',
  services: ['Corporate Supply', 'Institutional Supply', 'Export Supply'],
  phone: '0311-4666682',
  phoneHref: 'tel:+923114666682',
  whatsapp: '923114666682',
  email: 'info@neelhub.com',
  website: 'www.neelhub.com',
  address: 'Shop No. 1, Near Surmawala Mega Outlet, Kala Board, Malir, Karachi',
  hours: 'Mon–Sat, 9am to 7pm',
  mapUrl: 'https://www.google.com/maps/search/?api=1&query=Surmawala+Mega+Outlet+Kala+Board+Malir+Karachi',
  exportMarkets: ['UAE', 'Saudi Arabia', 'Oman'],
};

export function whatsappLink(text) {
  return `https://wa.me/${SITE.whatsapp}${text ? `?text=${encodeURIComponent(text)}` : ''}`;
}
