import { categories } from "@/data/products";

export function CategoryGrid() {
  return (
    <section className="py-10">
      <div className="container">
        <h2 className="text-2xl font-bold mb-6">Shop by Category</h2>
        
        <div className="grid grid-cols-4 md:grid-cols-8 gap-4">
          {categories.map((category, index) => (
            <button
              key={category.id}
              className="category-card animate-fade-in"
              style={{ animationDelay: `${index * 50}ms` }}
            >
              <span className="text-3xl">{category.icon}</span>
              <span className="text-xs font-medium text-center">{category.name}</span>
            </button>
          ))}
        </div>
      </div>
    </section>
  );
}
