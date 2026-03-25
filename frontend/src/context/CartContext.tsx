import { createContext, useContext, useState } from 'react';
import type { ReactNode } from 'react';
import type { Book } from '../types/Book';
import type { CartItem } from '../types/CartItem';

interface CartContextType {
  cart: CartItem[];
  addToCart: (book: Book) => void;
  removeFromCart: (bookID: number) => void;
  cartTotal: number;
  cartQuantity: number;
}

const CartContext = createContext<CartContextType>({
  cart: [],
  addToCart: () => {},
  removeFromCart: () => {},
  cartTotal: 0,
  cartQuantity: 0,
});

export function CartProvider({ children }: { children: ReactNode }) {
  const [cart, setCart] = useState<CartItem[]>([]);

  // Add a book to the cart, incrementing quantity if already present
  const addToCart = (book: Book) => {
    setCart((prev) => {
      const existing = prev.find((item) => item.book.bookID === book.bookID);
      if (existing) {
        return prev.map((item) =>
          item.book.bookID === book.bookID
            ? { ...item, quantity: item.quantity + 1 }
            : item
        );
      }
      return [...prev, { book, quantity: 1 }];
    });
  };

  // Remove a book from the cart entirely
  const removeFromCart = (bookID: number) => {
    setCart((prev) => prev.filter((item) => item.book.bookID !== bookID));
  };

  const cartTotal = cart.reduce(
    (sum, item) => sum + item.book.price * item.quantity,
    0
  );

  const cartQuantity = cart.reduce((sum, item) => sum + item.quantity, 0);

  return (
    <CartContext.Provider
      value={{ cart, addToCart, removeFromCart, cartTotal, cartQuantity }}
    >
      {children}
    </CartContext.Provider>
  );
}

export const useCart = () => useContext(CartContext);
