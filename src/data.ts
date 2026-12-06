export type Category = 'wash' | 'care' | 'tools';

export interface Variant {
  id: string;
  name: string;
  /** основной цвет упаковки (материал Body) */
  body: string;
  /** цвет крышки/ручки (материал Accent) */
  accent: string;
}
export interface SizeOption {
  label: string;
  price: number;
}
export interface Product {
  id: string;
  /** имя файла модели в public/models (без расширения) */
  model: string;
  category: Category;
  name: string;
  short: string;
  description: string;
  badge?: string;
  rating: number;
  reviews: number;
  /** подпись выбора вариантов: «Аромат» или «Цвет» */
  variantLabel: string;
  variants: Variant[];
  sizeLabel: string;
  sizes: SizeOption[];
  /** отношение ширины этикетки к высоте (под форму модели); 0 — нет этикетки */
  labelAspect: number;
  labelTitle: string;
  labelSub: string;
  specs: [string, string][];
}

const SCENTS: Variant[] = [
  { id: 'strawberry', name: 'Клубничный сорбет', body: '#ff7eb6', accent: '#ff2f92' },
  { id: 'marshmallow', name: 'Розовый зефир', body: '#ffc2dc', accent: '#f0509f' },
  { id: 'raspberry', name: 'Малиновый коктейль', body: '#e0287f', accent: '#ffc9e3' },
  { id: 'lavender', name: 'Лавандовый сон', body: '#d9b8f7', accent: '#ff5fae' },
];

const COLORS: Variant[] = [
  { id: 'pink', name: 'Нежно-розовый', body: '#ffa6cf', accent: '#ff2f92' },
  { id: 'fuchsia', name: 'Фуксия', body: '#f0309a', accent: '#ffe0ef' },
  { id: 'lilac', name: 'Сиреневый', body: '#d9b8f7', accent: '#ff5fae' },
  { id: 'milk', name: 'Молочно-розовый', body: '#ffe6f1', accent: '#ff69b4' },
];

export const CATEGORIES: { id: Category; name: string }[] = [
  { id: 'wash', name: 'Мытьё волос' },
  { id: 'care', name: 'Уход и маски' },
  { id: 'tools', name: 'Расчёски' },
];

export const PRODUCTS: Product[] = [
  {
    id: 'shampoo',
    model: 'shampoo',
    category: 'wash',
    name: 'Шампунь Pink Glow',
    short: 'Блеск и мягкость каждый день',
    description:
      'Нежный шампунь с экстрактом клубники и пантенолом. Бережно очищает, делает волосы гладкими и блестящими и оставляет сладкий аромат на весь день.',
    badge: 'Хит',
    rating: 4.9,
    reviews: 214,
    variantLabel: 'Аромат',
    variants: SCENTS,
    sizeLabel: 'Объём',
    sizes: [
      { label: '250 мл', price: 590 },
      { label: '400 мл', price: 840 },
    ],
    labelAspect: 1.06,
    labelTitle: 'ШАМПУНЬ',
    labelSub: 'для блеска волос',
    specs: [
      ['Тип', 'Шампунь для всех типов волос'],
      ['Основа', 'Мягкие ПАВ, пантенол, масло ши'],
      ['Упаковка', 'Флакон с флип-крышкой'],
      ['Без', 'Парабенов и силиконов'],
    ],
  },
  {
    id: 'conditioner',
    model: 'conditioner',
    category: 'wash',
    name: 'Бальзам Cotton Candy',
    short: 'Лёгкое расчёсывание без спутывания',
    description:
      'Бальзам-ополаскиватель с кератином и маслом аргании. Разглаживает волосы, облегчает расчёсывание и защищает кончики от сухости.',
    badge: 'Новинка',
    rating: 4.8,
    reviews: 132,
    variantLabel: 'Аромат',
    variants: SCENTS,
    sizeLabel: 'Объём',
    sizes: [
      { label: '250 мл', price: 620 },
      { label: '400 мл', price: 880 },
    ],
    labelAspect: 1.23,
    labelTitle: 'БАЛЬЗАМ',
    labelSub: 'для гладкости волос',
    specs: [
      ['Тип', 'Бальзам-ополаскиватель'],
      ['Основа', 'Кератин, масло арганы'],
      ['Упаковка', 'Флакон с помпой-дозатором'],
      ['Применение', 'После каждого мытья, 1–2 минуты'],
    ],
  },
  {
    id: 'mask',
    model: 'mask',
    category: 'care',
    name: 'Маска Sweet Repair',
    short: 'Интенсивное восстановление',
    description:
      'Густая маска для глубокого питания и восстановления. Наносите на влажные волосы на 5–7 минут — результат заметен после первого применения.',
    rating: 4.9,
    reviews: 187,
    variantLabel: 'Аромат',
    variants: SCENTS,
    sizeLabel: 'Объём',
    sizes: [
      { label: '200 мл', price: 890 },
      { label: '300 мл', price: 1250 },
    ],
    labelAspect: 2.4,
    labelTitle: 'МАСКА ДЛЯ ВОЛОС',
    labelSub: 'восстановление и питание',
    specs: [
      ['Тип', 'Маска для волос'],
      ['Основа', 'Масло ши, пантенол, протеины шёлка'],
      ['Упаковка', 'Банка с крышкой'],
      ['Применение', 'Раз в неделю'],
    ],
  },
  {
    id: 'serum',
    model: 'serum',
    category: 'care',
    name: 'Сыворотка Rose Drops',
    short: 'Сияние и защита кончиков',
    description:
      'Лёгкая несмываемая сыворотка с пипеткой. Запечатывает секущиеся кончики, придаёт зеркальный блеск и не утяжеляет волосы.',
    badge: 'Новинка',
    rating: 4.8,
    reviews: 98,
    variantLabel: 'Аромат',
    variants: SCENTS,
    sizeLabel: 'Объём',
    sizes: [
      { label: '30 мл', price: 790 },
      { label: '50 мл', price: 1150 },
    ],
    labelAspect: 1.4,
    labelTitle: 'СЫВОРОТКА',
    labelSub: 'для кончиков волос',
    specs: [
      ['Тип', 'Несмываемая сыворотка'],
      ['Основа', 'Силиконовые масла, витамин E'],
      ['Упаковка', 'Флакон с пипеткой'],
      ['Применение', '2–3 капли на влажные или сухие кончики'],
    ],
  },
  {
    id: 'brush',
    model: 'brush',
    category: 'tools',
    name: 'Расчёска-щётка Pink Paddle',
    short: 'Массажная щётка для любых волос',
    description:
      'Овальная щётка с мягкими щетинками и эргономичной ручкой. Распутывает волосы без боли, массирует кожу головы и разглаживает пряди.',
    badge: 'Хит',
    rating: 4.9,
    reviews: 305,
    variantLabel: 'Цвет',
    variants: COLORS,
    sizeLabel: 'Размер',
    sizes: [
      { label: 'Стандарт', price: 690 },
      { label: 'Мини', price: 490 },
    ],
    labelAspect: 0,
    labelTitle: '',
    labelSub: '',
    specs: [
      ['Тип', 'Массажная щётка'],
      ['Щетина', 'Мягкий нейлон'],
      ['Подушка', 'Резиновая, эластичная'],
      ['Подходит', 'Для длинных и средних волос'],
    ],
  },
  {
    id: 'comb',
    model: 'comb',
    category: 'tools',
    name: 'Расчёска-гребень Dream Comb',
    short: 'Антистатический гребень с ручкой',
    description:
      'Тонкий гребень с частыми зубцами и удобной цветной ручкой. Не электризует волосы и подходит для аккуратного пробора и укладки.',
    rating: 4.7,
    reviews: 76,
    variantLabel: 'Цвет',
    variants: COLORS,
    sizeLabel: 'Комплект',
    sizes: [
      { label: 'Гребень', price: 290 },
      { label: 'Гребень + чехол', price: 390 },
    ],
    labelAspect: 0,
    labelTitle: '',
    labelSub: '',
    specs: [
      ['Тип', 'Расчёска-гребень'],
      ['Материал', 'Антистатический пластик'],
      ['Зубцы', 'Частые, закруглённые'],
      ['Длина', '21 см'],
    ],
  },
];

export const minPrice = (p: Product): number => Math.min(...p.sizes.map((s) => s.price));
export const fmt = (n: number): string => n.toLocaleString('ru-RU') + ' сом';
