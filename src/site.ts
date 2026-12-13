export const links = {
  official: 'https://uhg.by/restaurants/michel/',
  reviews: 'https://yandex.by/maps/org/michel/115601659483/reviews/',
  yandex: 'https://yandex.by/maps/org/michel/115601659483/',
  yandexMenu: 'https://yandex.by/maps/org/michel/115601659483/menu/',
  yandexRoute: 'https://yandex.by/maps/?rtext=~53.8963%2C27.5537',
  googleRoute: 'https://www.google.com/maps/dir/?api=1&destination=53.8963%2C27.5537',
  googleCard: 'https://www.google.com/maps/search/?api=1&query=MICHEL+cafe%2C+Karla+Marksa+9%2C+Minsk',
  instagram: 'https://www.instagram.com/michelcafe.minsk/',
  telegram: 'https://t.me/michelcafeminsk',
  relax: 'https://michel.relax.by/',
  guru: 'https://restaurantguru.com/Michel-Minsk',
  buildingPhoto: 'https://commons.wikimedia.org/wiki/File:Мінск._Карла_Маркса_ў_сакавіку_2019_(06).jpg',
  buildingPhotoLicense: 'https://creativecommons.org/licenses/by-sa/3.0/',
};

export const cafe = {
  name: 'Michel',
  address: 'ул. Карла Маркса, 9',
  city: 'Минск',
  phone: '+375 44 726-11-11',
  telephone: '+375447261111',
  hours: '09:00–23:00',
  lastBooking: '22:30',
  latitude: 53.8963,
  longitude: 27.5537,
};

export function path(segment = '') {
  const base = import.meta.env.BASE_URL.replace(/\/$/, '');
  return `${base}/${segment}`;
}
