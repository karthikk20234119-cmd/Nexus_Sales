import { ProductCard } from "./ProductCard";
import { products } from "@/data/products";

interface ProductGridProps {
  title: string;
  subtitle?: string;
  showAll?: boolean;
}

export function ProductGrid({ title, subtitle, showAll = false }: ProductGridProps) {
  const displayProducts = showAll ? products : products.slice(0, 8);

  return (
    <section className="py-10">
      <div className="container">
        <div className="flex items-end justify-between mb-6">
          <div>
            <h2 className="text-2xl font-bold">{title}</h2>
            {subtitle && (
              <p className="text-muted-foreground mt-1">{subtitle}</p>
            )}
          </div>
          <a
            href="#"
            className="text-sm font-medium text-primary hover:underline"
          >
            View All →
          </a>
        </div>

        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 md:gap-6">
          {displayProducts.map((product, index) => (
            <div
              key={product.id}
              className="animate-fade-in"
              style={{ animationDelay: `${index * 75}ms` }}
            >
              <ProductCard product={product} />
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
