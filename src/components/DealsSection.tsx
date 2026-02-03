import { Timer, ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { dealProducts } from "@/data/products";
import { ProductCard } from "./ProductCard";

export function DealsSection() {
  return (
    <section className="py-10 bg-accent/50">
      <div className="container">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-6">
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 deal-gradient rounded-xl flex items-center justify-center">
              <Timer className="w-6 h-6 text-primary-foreground" />
            </div>
            <div>
              <h2 className="text-2xl font-bold">Deals of the Day</h2>
              <p className="text-muted-foreground">Hurry! Limited time offers</p>
            </div>
          </div>
          
          {/* Countdown Timer */}
          <div className="flex items-center gap-2">
            <span className="text-sm text-muted-foreground">Ends in:</span>
            <div className="flex gap-1">
              {["12", "34", "56"].map((time, i) => (
                <div key={i} className="flex items-center gap-1">
                  <span className="px-2 py-1 bg-foreground text-background font-bold rounded text-lg">
                    {time}
                  </span>
                  {i < 2 && <span className="font-bold">:</span>}
                </div>
              ))}
            </div>
          </div>
        </div>

        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 md:gap-6">
          {dealProducts.slice(0, 4).map((product, index) => (
            <div
              key={product.id}
              className="animate-fade-in"
              style={{ animationDelay: `${index * 100}ms` }}
            >
              <ProductCard product={product} />
            </div>
          ))}
        </div>

        <div className="flex justify-center mt-8">
          <Button variant="outline" size="lg">
            View All Deals
            <ArrowRight className="w-4 h-4" />
          </Button>
        </div>
      </div>
    </section>
  );
}
