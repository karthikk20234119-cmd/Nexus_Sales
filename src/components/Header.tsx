import { Search, ShoppingCart, User, Menu, MapPin, ChevronDown } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useCart } from "@/context/CartContext";
import { useState } from "react";
import { CartSheet } from "./CartSheet";

export function Header() {
  const { totalItems } = useCart();
  const [isCartOpen, setIsCartOpen] = useState(false);

  return (
    <header className="sticky top-0 z-50 w-full">
      {/* Main Header */}
      <div className="hero-gradient text-primary-foreground">
        <div className="container flex items-center gap-4 py-3">
          {/* Logo */}
          <a href="/" className="flex items-center gap-1 shrink-0">
            <span className="text-2xl font-bold tracking-tight">Shop</span>
            <span className="text-primary text-2xl font-bold">Mart</span>
          </a>

          {/* Delivery Location */}
          <button className="hidden md:flex items-center gap-1 text-sm hover:text-primary transition-colors">
            <MapPin className="w-4 h-4" />
            <div className="text-left">
              <p className="text-xs text-muted-foreground">Deliver to</p>
              <p className="font-medium">New York 10001</p>
            </div>
          </button>

          {/* Search Bar */}
          <div className="flex-1 max-w-2xl">
            <div className="relative flex">
              <div className="hidden sm:flex items-center gap-1 px-3 bg-secondary text-secondary-foreground rounded-l-lg border-r border-border cursor-pointer hover:bg-secondary/80">
                <span className="text-sm">All</span>
                <ChevronDown className="w-3 h-3" />
              </div>
              <Input
                type="search"
                placeholder="Search products, brands and more..."
                className="flex-1 h-11 rounded-l-lg sm:rounded-l-none rounded-r-none border-0 bg-card text-card-foreground focus-visible:ring-0"
              />
              <Button size="icon" className="h-11 w-12 rounded-l-none rounded-r-lg">
                <Search className="w-5 h-5" />
              </Button>
            </div>
          </div>

          {/* Right Actions */}
          <div className="flex items-center gap-2">
            <Button variant="ghost" className="hidden md:flex items-center gap-2 text-primary-foreground hover:bg-white/10">
              <User className="w-5 h-5" />
              <div className="text-left">
                <p className="text-xs opacity-80">Hello, Sign in</p>
                <p className="text-sm font-semibold">Account & Lists</p>
              </div>
            </Button>

            <Button
              variant="ghost"
              className="relative text-primary-foreground hover:bg-white/10"
              onClick={() => setIsCartOpen(true)}
            >
              <ShoppingCart className="w-6 h-6" />
              {totalItems > 0 && (
                <span className="absolute -top-1 -right-1 w-5 h-5 flex items-center justify-center bg-primary text-primary-foreground text-xs font-bold rounded-full animate-pulse-soft">
                  {totalItems}
                </span>
              )}
              <span className="hidden sm:inline ml-1 font-semibold">Cart</span>
            </Button>

            <Button variant="ghost" size="icon" className="md:hidden text-primary-foreground hover:bg-white/10">
              <Menu className="w-6 h-6" />
            </Button>
          </div>
        </div>

        {/* Category Nav */}
        <nav className="border-t border-white/10">
          <div className="container flex items-center gap-6 py-2 overflow-x-auto scrollbar-hide">
            <button className="flex items-center gap-1 text-sm font-medium whitespace-nowrap hover:text-primary transition-colors">
              <Menu className="w-4 h-4" />
              All Categories
            </button>
            {["Today's Deals", "Electronics", "Fashion", "Home", "Beauty", "Sports", "Books"].map((item) => (
              <a
                key={item}
                href="#"
                className="text-sm whitespace-nowrap hover:text-primary transition-colors"
              >
                {item}
              </a>
            ))}
          </div>
        </nav>
      </div>

      <CartSheet open={isCartOpen} onOpenChange={setIsCartOpen} />
    </header>
  );
}
