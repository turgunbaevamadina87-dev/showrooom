import { useMemo, useState } from 'react';
import Viewer3D from './components/Viewer3D';
import CartDrawer, { type CartItem } from './components/CartDrawer';
import { CATEGORIES, PRODUCTS, fmt, minPrice, type Category, type Product } from './data';

const MAX_PRICE = 1500;
const BASE = import.meta.env.BASE_URL;

export default function App() {
  // ----- каталог: фильтры -----
  const [category, setCategory] = useState<Category | 'all'>('all');
  const [maxPrice, setMaxPrice] = useState(MAX_PRICE);
  const [onlyTop, setOnlyTop] = useState(false);
  const [query, setQuery] = useState('');

  // ----- выбранный товар и его опции -----
  const [selectedId, setSelectedId] = useState(PRODUCTS[0].id);
  const product = PRODUCTS.find((p) => p.id === selectedId)!;
  const [variantId, setVariantId] = useState(product.variants[0].id);
  const [sizeIdx, setSizeIdx] = useState(0);
  const [qty, setQty] = useState(1);

  // ----- 3D-просмотр -----
  const [autoRotate, setAutoRotate] = useState(true);
  const [wireframe, setWireframe] = useState(false);
  const [resetKey, setResetKey] = useState(0);

  // ----- корзина, избранное, уведомления -----
  const [cart, setCart] = useState<CartItem[]>([]);
  const [cartOpen, setCartOpen] = useState(false);
  const [favs, setFavs] = useState<string[]>([]);
  const [toast, setToast] = useState('');

  const variant = product.variants.find((v) => v.id === variantId) ?? product.variants[0];
  const size = product.sizes[sizeIdx];
  const cartCount = cart.reduce((s, i) => s + i.qty, 0);

  const label = useMemo(
    () => ({
      aspect: product.labelAspect || 1,
      title: product.labelTitle,
      sub: product.labelSub,
      scent: variant.name,
      size: size.label,
      accent: variant.accent,
    }),
    [product, variant, size],
  );

  const showToast = (text: string) => {
    setToast(text);
    window.setTimeout(() => setToast(''), 2600);
  };

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return PRODUCTS.filter(
      (p) =>
        (category === 'all' || p.category === category) &&
        (!onlyTop || Boolean(p.badge)) &&
        minPrice(p) <= maxPrice &&
        (q === '' || (p.name + ' ' + p.short).toLowerCase().includes(q)),
    );
  }, [category, onlyTop, maxPrice, query]);

  const resetFilters = () => {
    setCategory('all');
    setOnlyTop(false);
    setMaxPrice(MAX_PRICE);
    setQuery('');
  };

  const selectProduct = (p: Product) => {
    setSelectedId(p.id);
    setVariantId(p.variants[0].id);
    setSizeIdx(0);
    setQty(1);
    window.setTimeout(() => document.getElementById('product')?.scrollIntoView({ behavior: 'smooth' }), 0);
  };

  const addToCart = () => {
    const key = `${product.id}|${variant.id}|${size.label}`;
    const details = `${product.variantLabel}: ${variant.name} · ${size.label}`;
    setCart((c) => {
      const found = c.find((i) => i.key === key);
      if (found) return c.map((i) => (i.key === key ? { ...i, qty: i.qty + qty } : i));
      return [...c, { key, name: product.name, details, price: size.price, qty }];
    });
    showToast(`Добавлено в корзину: ${product.name} × ${qty} 💖`);
  };

  const toggleFav = (id: string) =>
    setFavs((f) => (f.includes(id) ? f.filter((x) => x !== id) : [...f, id]));

  const specs: [string, string][] = [
    ...product.specs.slice(0, 1),
    [product.variantLabel, variant.name],
    [product.sizeLabel, size.label],
    ...product.specs.slice(1),
  ];

  return (
    <div className="page">
      {/* ---------- навбар ---------- */}
      <header className="header">
        <a className="header__logo" href="#top">Pinkissima</a>
        <nav className="header__nav">
          <a href="#top">Главная</a>
          <a href="#catalog">Каталог</a>
          <a href="#product">3D-просмотр</a>
          <a href="#contacts">Контакты</a>
        </nav>
        <input
          className="header__search"
          type="search"
          placeholder="Поиск товаров…"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          aria-label="Поиск"
        />
        <button className="cart-btn" onClick={() => setCartOpen(true)}>
          🛒 Корзина <span className="cart-btn__count">{cartCount}</span>
        </button>
      </header>

      <main className="main" id="top">
        {/* ---------- баннер ---------- */}
        <section className="hero">
          <div className="hero__text">
            <span className="badge">Розовая коллекция ✨</span>
            <h1>Розовый мир ухода за волосами</h1>
            <p>Шампуни, бальзамы, маски, сыворотки и расчёски. Рассмотрите каждый флакон в 3D, выберите аромат и цвет.</p>
            <div className="hero__actions">
              <a className="btn btn--primary" href="#catalog">Смотреть каталог</a>
              <a className="btn btn--ghost" href="#product">Открыть 3D</a>
            </div>
          </div>
          <div className="hero__deco" aria-hidden="true">💖 ✨ 🎀</div>
        </section>

        {/* ---------- каталог: сайдбар + карточки ---------- */}
        <section className="catalog" id="catalog">
          <aside className="sidebar">
            <h3>Категории</h3>
            <ul className="sidebar__list">
              <li>
                <button className={category === 'all' ? 'side-link side-link--on' : 'side-link'} onClick={() => setCategory('all')}>
                  Все товары <span>{PRODUCTS.length}</span>
                </button>
              </li>
              {CATEGORIES.map((c) => (
                <li key={c.id}>
                  <button className={category === c.id ? 'side-link side-link--on' : 'side-link'} onClick={() => setCategory(c.id)}>
                    {c.name} <span>{PRODUCTS.filter((p) => p.category === c.id).length}</span>
                  </button>
                </li>
              ))}
            </ul>

            <h3>Подборки</h3>
            <div className="sidebar__checks">
              <label>
                <input type="checkbox" checked={onlyTop} onChange={(e) => setOnlyTop(e.target.checked)} />
                Только хиты и новинки
              </label>
            </div>

            <h3>Цена до: <b>{fmt(maxPrice)}</b></h3>
            <input
              className="sidebar__range"
              type="range"
              min={300}
              max={MAX_PRICE}
              step={50}
              value={maxPrice}
              onChange={(e) => setMaxPrice(Number(e.target.value))}
            />

            <button className="btn btn--ghost btn--wide" onClick={resetFilters}>Сбросить фильтры</button>
          </aside>

          <div className="catalog__content">
            <div className="catalog__head">
              <h2>Каталог</h2>
              <span className="muted">Найдено: {filtered.length}</span>
            </div>
            {filtered.length === 0 ? (
              <div className="empty">Ничего не найдено. Измените фильтры или запрос 💔</div>
            ) : (
              <div className="grid">
                {filtered.map((p) => (
                  <article key={p.id} className={p.id === selectedId ? 'card-p card-p--on' : 'card-p'}>
                    <button className="card-p__img" onClick={() => selectProduct(p)} aria-label={`Открыть ${p.name} в 3D`}>
                      <img
                        src={`${BASE}img/${p.model}.png`}
                        alt={p.name}
                        onError={(e) => ((e.currentTarget as HTMLImageElement).style.visibility = 'hidden')}
                      />
                      {p.badge && <span className="badge card-p__badge">{p.badge}</span>}
                    </button>
                    <button
                      className={favs.includes(p.id) ? 'card-p__fav card-p__fav--on' : 'card-p__fav'}
                      onClick={() => toggleFav(p.id)}
                      aria-label="В избранное"
                    >
                      {favs.includes(p.id) ? '♥' : '♡'}
                    </button>
                    <div className="card-p__body">
                      <h4>{p.name}</h4>
                      <p className="muted">{p.short}</p>
                      <div className="card-p__row">
                        <b>от {fmt(minPrice(p))}</b>
                        <button className="btn btn--small" onClick={() => selectProduct(p)}>Смотреть в 3D</button>
                      </div>
                    </div>
                  </article>
                ))}
              </div>
            )}
          </div>
        </section>

        {/* ---------- карточка товара с 3D ---------- */}
        <section className="product" id="product">
          <div className="product__media">
            <Viewer3D
              key={product.id}
              modelName={product.model}
              bodyColor={variant.body}
              accentColor={variant.accent}
              label={label}
              autoRotate={autoRotate}
              wireframe={wireframe}
              resetKey={resetKey}
            />
            <div className="toolbar">
              <button className={autoRotate ? 'tool tool--on' : 'tool'} onClick={() => setAutoRotate((v) => !v)}>
                ⟳ Автовращение
              </button>
              <button className={wireframe ? 'tool tool--on' : 'tool'} onClick={() => setWireframe((v) => !v)}>
                ◇ Каркас
              </button>
              <button className="tool" onClick={() => setResetKey((k) => k + 1)}>
                ⌖ Сбросить вид
              </button>
            </div>
          </div>

          <div className="product__info">
            <div className="breadcrumbs">
              Главная / {CATEGORIES.find((c) => c.id === product.category)?.name} / {product.name}
            </div>
            {product.badge && <span className="badge">{product.badge}</span>}
            <h2 className="product__title">{product.name}</h2>
            <div className="rating">★★★★★ <span>{product.rating} · {product.reviews} отзывов</span></div>

            <div className="price">
              {fmt(size.price * qty)}
              {qty > 1 && <small>{fmt(size.price)} за шт.</small>}
            </div>
            <p className="lead">{product.description}</p>

            <div className="option">
              <div className="option__title">{product.variantLabel}: <b>{variant.name}</b></div>
              <div className="swatches">
                {product.variants.map((v) => (
                  <button
                    key={v.id}
                    className={v.id === variant.id ? 'swatch swatch--active' : 'swatch'}
                    style={{ background: `linear-gradient(135deg, ${v.body} 50%, ${v.accent} 50%)` }}
                    title={v.name}
                    aria-label={v.name}
                    onClick={() => setVariantId(v.id)}
                  />
                ))}
              </div>
            </div>

            <div className="option">
              <div className="option__title">{product.sizeLabel}</div>
              <div className="chips">
                {product.sizes.map((s, i) => (
                  <button key={s.label} className={i === sizeIdx ? 'chip chip--active' : 'chip'} onClick={() => setSizeIdx(i)}>
                    {s.label}
                  </button>
                ))}
              </div>
            </div>

            <div className="buy">
              <div className="qty">
                <button onClick={() => setQty((q) => Math.max(1, q - 1))} aria-label="Меньше">−</button>
                <span>{qty}</span>
                <button onClick={() => setQty((q) => Math.min(10, q + 1))} aria-label="Больше">+</button>
              </div>
              <button className="btn btn--primary" onClick={addToCart}>Добавить в корзину</button>
              <button
                className={favs.includes(product.id) ? 'btn btn--ghost btn--fav' : 'btn btn--ghost'}
                onClick={() => toggleFav(product.id)}
                aria-label="В избранное"
              >
                {favs.includes(product.id) ? '♥' : '♡'}
              </button>
            </div>

            <ul className="perks">
              <li>🚚 Бесплатная доставка от 1 500 сом</li>
              <li>🎀 Подарочная упаковка в розовой коробке</li>
              <li>✔ Оригинальная продукция, сертификат качества</li>
            </ul>
          </div>
        </section>

        <section className="details">
          <div className="card">
            <h2>Характеристики</h2>
            <dl className="specs">
              {specs.map(([k, v]) => (
                <div key={k} className="specs__row">
                  <dt>{k}</dt>
                  <dd>{v}</dd>
                </div>
              ))}
            </dl>
          </div>
          <div className="card">
            <h2>Как смотреть в 3D</h2>
            <p>Зажмите левую кнопку мыши и тяните: товар повернётся. Колесо мыши приближает и отдаляет. На телефоне работают свайп и щипок двумя пальцами.</p>
            <p>Кнопка «Каркас» показывает сетку модели, «Сбросить вид» возвращает исходный ракурс. Аромат и цвет меняют упаковку прямо на модели.</p>
          </div>
        </section>
      </main>

      <footer className="footer" id="contacts">
        <div className="footer__cols">
          <div>
            <div className="header__logo">Pinkissima</div>
            <p className="muted">Учебный проект: React + TypeScript + Three.js</p>
          </div>
          <div>
            <b>Покупателям</b>
            <p className="muted">Доставка и оплата<br />Возврат и обмен<br />Подбор ухода</p>
          </div>
          <div>
            <b>Контакты</b>
            <p className="muted">Бишкек<br />+996 000 00 00 00<br />hello@pinkissima.example</p>
          </div>
        </div>
        <div className="footer__copy">© 2026 Pinkissima</div>
      </footer>

      <CartDrawer
        open={cartOpen}
        items={cart}
        onClose={() => setCartOpen(false)}
        onRemove={(key) => setCart((c) => c.filter((i) => i.key !== key))}
        onClear={() => setCart([])}
        onCheckout={() => {
          setCartOpen(false);
          setCart([]);
          showToast('Спасибо! Это демо-проект: заказ не отправляется 💖');
        }}
      />
      {toast && <div className="toast" role="status">{toast}</div>}
    </div>
  );
}
