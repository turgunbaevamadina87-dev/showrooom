import { fmt } from '../data';

export interface CartItem {
  key: string;
  name: string;
  details: string;
  price: number;
  qty: number;
}

interface Props {
  open: boolean;
  items: CartItem[];
  onClose: () => void;
  onRemove: (key: string) => void;
  onClear: () => void;
  onCheckout: () => void;
}

export default function CartDrawer({ open, items, onClose, onRemove, onClear, onCheckout }: Props) {
  const total = items.reduce((s, i) => s + i.price * i.qty, 0);
  return (
    <>
      <div className={open ? 'backdrop backdrop--open' : 'backdrop'} onClick={onClose} />
      <aside className={open ? 'drawer drawer--open' : 'drawer'} aria-hidden={!open}>
        <div className="drawer__head">
          <h2>Корзина</h2>
          <button className="icon-btn" onClick={onClose} aria-label="Закрыть">✕</button>
        </div>
        {items.length === 0 ? (
          <p className="drawer__empty">Пока пусто. Выберите украшение в каталоге.</p>
        ) : (
          <ul className="drawer__list">
            {items.map((i) => (
              <li key={i.key}>
                <div>
                  <b>{i.name}</b>
                  <div className="drawer__meta">{i.details}</div>
                  <div className="drawer__meta">{i.qty} × {fmt(i.price)}</div>
                </div>
                <button className="icon-btn" onClick={() => onRemove(i.key)} aria-label="Удалить">🗑</button>
              </li>
            ))}
          </ul>
        )}
        <div className="drawer__foot">
          <div className="drawer__total"><span>Итого</span><b>{fmt(total)}</b></div>
          <button className="btn btn--primary" disabled={items.length === 0} onClick={onCheckout}>
            Оформить заказ
          </button>
          <button className="btn btn--ghost btn--wide" disabled={items.length === 0} onClick={onClear}>
            Очистить корзину
          </button>
        </div>
      </aside>
    </>
  );
}
