import { Header } from "@/components/Header";
import { HeroBanner } from "@/components/HeroBanner";
import { CategoryGrid } from "@/components/CategoryGrid";
import { ProductGrid } from "@/components/ProductGrid";
import { DealsSection } from "@/components/DealsSection";
import { Footer } from "@/components/Footer";

const Index = () => {
  return (
    <div className="min-h-screen bg-background">
      <Header />
      <main>
        <HeroBanner />
        <CategoryGrid />
        <DealsSection />
        <ProductGrid 
          title="Featured Products" 
          subtitle="Handpicked items just for you" 
        />
        <ProductGrid 
          title="Best Sellers" 
          subtitle="Top-rated products loved by customers" 
        />
      </main>
      <Footer />
    </div>
  );
};

export default Index;
