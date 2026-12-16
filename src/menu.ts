import type { ImageMetadata } from 'astro';

export type MenuItem = {
  id: number;
  name: string;
  price: number;
  weight?: number;
  description?: string;
};

type MenuGroup = {
  slug: string;
  name: string;
  items: MenuItem[];
};

export const menu: MenuGroup[] = [
  {
    slug: 'vitello',
    name: 'Без категории',
    items: [
      { id: 1, name: 'Вителло тоннато с бородинским хлебом', price: 30, weight: 190, description: 'Говядина су-вид с соусом из тунца, анчоусов, жареных яиц, каперсов, оливкового масла, чеснока, лимонного сока, горчицы и сахара. Сверху бородинская крошка, чёрный перец, каперсы и оливковое масло.' },
    ],
  },
  {
    slug: 'starters',
    name: 'Закуски',
    items: [
      { id: 2, name: 'Крокеты из креветок с ромеско', price: 20, weight: 120, description: 'Креветки в золотистой хрустящей панировке. Ромеско из печёного перца с дижонской горчицей и растительным маслом.' },
      { id: 3, name: 'Тартар из форели с чипсами и взбитым маслом', price: 35, weight: 230, description: 'Кубики форели с кунжутным маслом, маслом чили, соевым соусом и нори. Подача со взбитым творожным сыром с кинзой и хрустящим картофелем пай.' },
    ],
  },
  {
    slug: 'salads',
    name: 'Салаты',
    items: [
      { id: 4, name: 'Салат с ростбифом и овощами', price: 35, weight: 250, description: 'Ростбиф, перец, шампиньоны и цукини на гриле. Заправка с соусом таре и трюфельным маслом, сверху кунжут и кешью.' },
      { id: 5, name: 'Греческий салат', price: 35, weight: 240, description: 'Листья салата, черри, огурец, сладкий перец и оливки с косточкой. Сверху красный лук и раскрошенная фета.' },
      { id: 6, name: 'Салат с киноа, печёным перцем и авокадо', price: 35, weight: 320, description: 'Авокадо и печёный перец с холодной киноа, рукколой и кинзой. Заправка из оливкового масла с солью и перцем, сверху голубика, кунжут и кешью.' },
    ],
  },
  {
    slug: 'fish',
    name: 'Рыба и морепродукты',
    items: [
      { id: 7, name: 'Фиш энд Чипс', price: 45, weight: 450, description: 'Филе трески в темпуре, обжаренное в растительном масле. К рыбе подают картофель пай и соус тартар.' },
    ],
  },
  {
    slug: 'meat',
    name: 'Мясо',
    items: [
      { id: 8, name: 'Стейк с мятым картофелем и острым перцем', price: 60, weight: 420, description: 'Говяжий стейк на сливочном масле с чесноком и тимьяном. Подаётся с маринованным зелёным чили, обжаренным бэби-картофелем и соусом умами. В составе соуса указаны нут, порей, зелёный лук, фенхель, шиитаке, бонито и соевый соус.' },
      { id: 9, name: 'Ньокки с ростбифом и соусом блючиз', price: 42, weight: 320, description: 'Ньокки из печёного картофеля со сливками и голубым сыром. Сверху ростбиф средней прожарки и зелёное масло.' },
      { id: 10, name: 'Кебаб из индейки с печёными овощами', price: 42, weight: 350, description: 'Запечённый кебаб на шпажке из индейки с шалотом, чесноком, специями и кисло-сладким соусом. Гарнир из печёных овощей, крема из корня сельдерея, зелени и соуса тартар.' },
    ],
  },
  {
    slug: 'vegetables',
    name: 'Овощи',
    items: [
      { id: 11, name: 'Фалафель с соусом из авокадо и греческого йогурта', price: 32, weight: 350, description: 'Фалафель из нута с красным луком, чесноком, укропом, кинзой, кумином и паприкой. Подаётся с хрустящей роти, гуакамоле и дзадзики.' },
    ],
  },
  {
    slug: 'soups',
    name: 'Суп',
    items: [
      { id: 12, name: 'Томатный суп с киноа и цветной капустой', price: 20, weight: 350, description: 'Крем-суп на овощном бульоне с томатами, красным перцем, луком, чесноком и тимьяном. В тарелке киноа и обжаренная цветная капуста с зирой.' },
      { id: 13, name: 'Суп с пастой орзо и белыми грибами', price: 28, weight: 220, description: 'Белые грибы и эринги, обжаренные на сливочном и растительном масле. Овощной бульон, паста орзо, тонко нарезанный порей и зелёное масло.' },
    ],
  },
  {
    slug: 'desserts',
    name: 'Десерт',
    items: [
      { id: 14, name: 'Баскский чизкейк с солёной карамелью', price: 20, weight: 170, description: 'Чизкейк из сливочного сыра, сливок и яиц. Подаётся с солёной карамелью и карамелизованными орехами.' },
      { id: 15, name: 'Морковный торт', price: 15, weight: 170, description: 'Морковный бисквит с орехами, вяленой клюквой и кремом из сливочного сыра, масла и сахарной пудры. Сверху морковная крошка и карамелизованный орех.' },
      { id: 16, name: 'Шоколадный пирог', price: 20, description: 'Влажный пирог из молочного и горького шоколада, выпеченный без муки. Подаётся с шариком мороженого.' },
      { id: 17, name: 'Тирамису', price: 20, weight: 220, description: 'Воздушный крем из маскарпоне, савоярди с пропиткой из эспрессо и тёмного рома, сверху какао.' },
    ],
  },
  {
    slug: 'toast',
    name: 'Закуски · тост',
    items: [
      { id: 18, name: 'Авокадо-тост', price: 30, weight: 195, description: 'Французский хлеб «Кампань» из пекарни PAUL, поджаренный на сливочном масле, с хумусом и половинкой авокадо. Заправка на основе соевого соуса и терияки, дроблёные фисташки и фисташковый крем.' },
    ],
  },
];

// Additional dishes from https://eda-dostavka.com/minsk/restorany/michel/.
// Preserve the original prices and IDs for dishes already in the photo catalog.
const additions: MenuGroup[] = [
  { slug: 'breakfast', name: 'Завтраки', items: [
    { id: 19, name: 'Сырники с соусом из манго и личи', weight: 350, price: 23 },
    { id: 20, name: 'Бенедикт с креветками на гриле', weight: 310, price: 36 },
    { id: 21, name: 'Рисовая каша с ананасом на гриле', weight: 330, price: 22 },
    { id: 22, name: 'Сырники с ягодным компоте', weight: 300, price: 23 },
    { id: 23, name: 'Сырники с солёной карамелью', weight: 280, price: 23 },
  ] },
  { slug: 'spreads', name: 'Намазки', items: [
    { id: 24, name: 'Грибной паштет', weight: 200, price: 10 },
    { id: 25, name: 'Баклажанная сальса', weight: 180, price: 10 },
    { id: 26, name: 'Сальса из печёного перца', weight: 190, price: 10 },
    { id: 27, name: 'Говяжий тартар с каперсами', weight: 160, price: 10 },
    { id: 28, name: 'Хумус с томатами кимчи', weight: 200, price: 10 },
  ] },
  { slug: 'starters', name: 'Закуски', items: [
    { id: 29, name: 'Хумус с зелёными маринованными томатами', weight: 270, price: 20 },
    { id: 30, name: 'Пататас бравас', weight: 170, price: 15 },
    { id: 31, name: 'Говяжий тартар с баклажанной сальсой', weight: 270, price: 25 },
  ] },
  { slug: 'salads', name: 'Салаты', items: [
    { id: 32, name: 'Салат со стейком, печёной тыквой и копчёным миндалём', weight: 210, price: 30 },
    { id: 33, name: 'Цезарь с цыплёнком', weight: 245, price: 25 },
    { id: 34, name: 'Салат с северными креветками', weight: 220, price: 32 },
  ] },
  { slug: 'soups', name: 'Супы', items: [
    { id: 35, name: 'Крем-суп из овощей на гриле с томлёной говядиной', weight: 300, price: 20 },
    { id: 36, name: 'Морепродукты в пряном бульоне', weight: 340, price: 22 },
  ] },
  { slug: 'fish', name: 'Рыба и морепродукты', items: [
    { id: 37, name: 'Рисовая лапша с креветками', weight: 285, price: 38 },
    { id: 38, name: 'Кальмар на гриле, пюре из корня сельдерея и сальса верде', weight: 270, price: 30 },
    { id: 39, name: 'Лосось с солёными мандаринами и жареным картофелем', weight: 290, price: 40 },
  ] },
  { slug: 'meat', name: 'Мясо', items: [
    { id: 40, name: 'Фланк-стейк с соусом беарнез и картофелем фри', weight: 280, price: 45 },
    { id: 41, name: 'Голубцы с говядиной, страчателлой и ромеско', weight: 350, price: 25 },
    { id: 42, name: 'Цыплёнок с маринованными грибами и сливочным пюре', weight: 340, price: 25 },
  ] },
];

for (const group of additions) {
  const section = menu.find(entry => entry.slug === group.slug);
  if (section) section.items.push(...group.items);
  else menu.push(group);
}

const photos = import.meta.glob<ImageMetadata>('./assets/menu/*.webp', { eager: true, import: 'default' });

export function menuPhoto(item: MenuItem): ImageMetadata | undefined {
  return photos[`./assets/menu/${String(item.id).padStart(2, '0')}.webp`];
}

// Keep the original sections for structured data and old hash links.
export const dishes = menu.flatMap(group => group.items.map(item => ({
  ...item,
  section: group.slug,
  groupName: group.name,
  category: ['toast', 'vitello'].includes(group.slug) ? 'starters' : group.slug,
})));

export function dishById(id: number) {
  const dish = dishes.find(item => item.id === id);
  if (!dish) throw new Error(`Missing menu item ${id}`);
  return dish;
}
