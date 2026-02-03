import { Button } from "@/components/ui/button";
import { ChevronRight, Zap } from "lucide-react";

export function HeroBanner() {
  return (
    <section className="relative overflow-hidden hero-gradient text-primary-foreground">
      <div className="absolute inset-0 bg-[url('data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iNjAiIGhlaWdodD0iNjAiIHZpZXdCb3g9IjAgMCA2MCA2MCIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj48ZyBmaWxsPSJub25lIiBmaWxsLXJ1bGU9ImV2ZW5vZGQiPjxnIGZpbGw9IiNmZmYiIGZpbGwtb3BhY2l0eT0iMC4wMyI+PHBhdGggZD0iTTM2IDM0djItSDI0di0yaDEyek0zNiAyNHYySDI0di0yaDEyeiIvPjwvZz48L2c+PC9zdmc+')] opacity-50" />
      
      <div className="container relative py-12 md:py-20">
        <div className="grid md:grid-cols-2 gap-8 items-center">
          <div className="space-y-6 animate-fade-in">
            <div className="inline-flex items-center gap-2 px-4 py-2 bg-primary/20 rounded-full text-sm font-medium">
              <Zap className="w-4 h-4 text-primary" />
              Flash Sale - Up to 70% Off
            </div>
            
            <h1 className="text-4xl md:text-5xl lg:text-6xl font-bold leading-tight">
              Shop the Best
              <span className="block text-primary">Deals of the Season</span>
            </h1>
            
            <p className="text-lg text-gray-300 max-w-md">
              Discover amazing products at unbeatable prices. Free shipping on orders over $50.
            </p>
            
            <div className="flex flex-wrap gap-4">
              <Button variant="hero" size="lg">
                Shop Now
                <ChevronRight className="w-5 h-5" />
              </Button>
              <Button variant="outline" size="lg" className="border-white/30 text-white hover:bg-white/10">
                View Deals
              </Button>
            </div>

            <div className="flex items-center gap-8 pt-4">
              <div>
                <p className="text-2xl font-bold">10M+</p>
                <p className="text-sm text-gray-400">Happy Customers</p>
              </div>
              <div className="w-px h-10 bg-white/20" />
              <div>
                <p className="text-2xl font-bold">50K+</p>
                <p className="text-sm text-gray-400">Products</p>
              </div>
              <div className="w-px h-10 bg-white/20" />
              <div>
                <p className="text-2xl font-bold">99%</p>
                <p className="text-sm text-gray-400">Satisfaction</p>
              </div>
            </div>
          </div>

          <div className="relative hidden md:block">
            <div className="absolute -top-10 -right-10 w-72 h-72 bg-primary/30 rounded-full blur-3xl" />
            <div className="absolute -bottom-10 -left-10 w-48 h-48 bg-primary/20 rounded-full blur-2xl" />
            <img
              src="https://images.unsplash.com/photo-1607082348824-0a96f2a4b9da?w=600&h=500&fit=crop"
              alt="Shopping bags"
              className="relative rounded-2xl shadow-2xl animate-fade-in"
            />
          </div>
        </div>
      </div>
    </section>
  );
}
