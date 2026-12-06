# Pinkissima — розовый уход за волосами с 3D-просмотром

React + TypeScript (Vite) + Three.js. Шесть товаров: шампунь, бальзам, маска, сыворотка, расчёска-щётка, расчёска-гребень.

## Запуск
    npm install
    npm run dev       # разработка
    npm run build     # сборка в dist/ (base './' — подходит для GitHub Pages)

## Что есть на странице
Навбар с поиском и корзиной, баннер, сайдбар (категории, подборки, цена), каталог карточек,
3D-карточка товара (аромат/цвет, объём/размер, количество), корзина-панель, избранное, подвал.

## Структура
- `src/data.ts` — товары, ароматы и цвета (чтобы добавить товар — добавьте объект в PRODUCTS)
- `src/App.tsx` — страница
- `src/components/Viewer3D.tsx` — Scene, PerspectiveCamera, WebGLRenderer, свет, OrbitControls, OBJLoader + MTLLoader
- `src/components/CartDrawer.tsx` — корзина
- `src/labelTexture.ts` — этикетка на флаконах (canvas-текстура)
- `public/models/*.obj, *.mtl` — 3D-модели
- `public/img/*.png` — превью для карточек
- `tools/generate-models.mjs` — генератор моделей (`node tools/generate-models.mjs`)

## Своя модель
Положите `name.obj` и `name.mtl` в `public/models/`, добавьте товар в `src/data.ts` с `model: 'name'`.
Материалы в .mtl называйте: `Body` (основной цвет), `Accent` (крышка/ручка) — они перекрашиваются;
`Label` — этикетка (нужны UV), `Dark` и `Bristle` остаются как есть.
Модель сама центрируется и масштабируется. Превью для карточки положите в `public/img/name.png`.
