/**
 * Company facts in one place. Everything in [square brackets] is a
 * placeholder waiting for real details from Marko; search the repo for "[" to
 * find them all before launch.
 */
export const site = {
  name: 'NETIX',
  legalName: 'NETIX d.o.o.',
  url: 'https://www.netix.si',
  email: 'info@netix.si',
  securityEmail: 'info@netix.si',
  phone: '[+386 phone]',
  phoneHref: '', // e.g. 'tel:+38640123456'
  linkedin: '', // e.g. 'https://www.linkedin.com/company/netix'
  bookingUrl: '', // e.g. a Cal.com or Microsoft Bookings link
  street: '[Street address]',
  postalCode: '6320',
  city: 'Portorož',
  country: 'Slovenia',
  countrySl: 'Slovenija',
  regNo: '[xxxxxxx]',
  vatId: 'SI[xxxxxxxx]',
  founder: {
    name: 'Marko [Surname]',
    photo: '', // put the file in public/img/ and write '/img/marko.webp'
    certifications: ['[Certification 1]', '[Certification 2]', '[Certification 3]'],
  },
  /** Partner and certification logos for the proof strip: files in public/img/partners/. */
  partners: [] as { name: string; logo: string }[],
  stats: { en: '[N] years · [N] networks designed', sl: '[N] let · [N] zasnovanih omrežij' },
};
