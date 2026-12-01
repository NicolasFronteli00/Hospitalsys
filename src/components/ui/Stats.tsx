import './Stats.css';

export function Stats({ items }: { items: { value: number; label: string }[] }) {
  return (
    <div className="stats">
      {items.map((item) => (
        <div key={item.label} className="stats__item">
          <b className="stats__value">{item.value}</b>
          {item.label}
        </div>
      ))}
    </div>
  );
}
