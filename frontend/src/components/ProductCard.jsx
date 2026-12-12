import { useQuoteList } from '../lib/quoteList.jsx';

export function ProductImage({ product }) {
  if (product.image) {
    return (
      <div className="pcard__media">
        <img src={product.image} alt={product.name} loading="lazy" width="800" height="493" />
        <span className="pcard__code">{product.code}</span>
      </div>
    );
  }
  // Tasveer nahi to saaf sa dark tile jis par product ka naam likha hai.
  return (
    <div className="pcard__media pcard__media--blank" aria-hidden="true">
      <span className="pcard__blank-name">{product.name}</span>
      <span className="pcard__code">{product.code}</span>
    </div>
  );
}

export default function ProductCard({ product, categoryName }) {
  const { add, remove, has } = useQuoteList();
  const added = has(product.code);
  return (
    <article className="pcard">
      <ProductImage product={product} />
      <div className="pcard__body">
        <p className="pcard__cat">{categoryName}</p>
        <h3 className="pcard__name">{product.name}</h3>
        <p className="pcard__desc">{product.description}</p>
        {product.unit && <p className="pcard__unit">{product.category === 'foods' ? 'Packing' : 'Unit'}: {product.unit}</p>}
        <button
          type="button"
          className={`btn btn--block ${added ? 'btn--dark' : 'btn--outline'}`}
          onClick={() => (added ? remove(product.code) : add(product))}
          aria-pressed={added}
        >
          {added ? 'Added · remove' : 'Add to quote list'}
        </button>
      </div>
    </article>
  );
}
