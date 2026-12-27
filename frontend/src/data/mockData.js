export const mockProducts = [
  {
    id: 1,
    productName: "Elysian Silk Evening Gown",
    price: 340.00,
    stock: 12,
    description: "Flowing double-georgette pure silk gown with draped halter neckline, open back with delicate gold-tone chains, and subtle floor-sweeping train. Hand-finished by master artisans in our Parisian atelier.",
    categoryId: 1,
    categoryName: "Dresses & Gowns",
    imageUrl: "https://images.unsplash.com/photo-1595777457583-95e059d581b8?q=80&w=1000&auto=format&fit=crop",
    badge: "HAUTE COUTURE",
    isNew: true,
  },
  {
    id: 2,
    productName: "Velvet Sculpted Blazer",
    price: 280.00,
    stock: 8,
    description: "Tailored plush Italian cotton-velvet blazer featuring sharp structured shoulders, peaked lapels, and custom cast antique gold heraldic buttons.",
    categoryId: 2,
    categoryName: "Outerwear & Tailoring",
    imageUrl: "https://images.unsplash.com/photo-1539109136881-3be0616acf4b?q=80&w=1000&auto=format&fit=crop",
    badge: "SIGNATURE",
    isNew: true,
  },
  {
    id: 3,
    productName: "Lumière Satin Slip Dress",
    price: 195.00,
    stock: 15,
    description: "Bias-cut mulberry silk satin slip dress designed to skim the contours effortlessly. Delicate French lace trims the scalloped neckline.",
    categoryId: 1,
    categoryName: "Dresses & Gowns",
    imageUrl: "https://images.unsplash.com/photo-1566174053879-31528523f8ae?q=80&w=1000&auto=format&fit=crop",
    badge: "BESTSELLER",
    isNew: false,
  },
  {
    id: 4,
    productName: "Bespoke Cashmere Wrap Coat",
    price: 490.00,
    stock: 5,
    description: "Crafted from double-faced pure Mongolian cashmere, this iconic belted coat delivers timeless warmth with an exaggerated storm flap and raglan sleeves.",
    categoryId: 2,
    categoryName: "Outerwear & Tailoring",
    imageUrl: "https://images.unsplash.com/photo-1515886657613-9f3515b0c78f?q=80&w=1000&auto=format&fit=crop",
    badge: "LUXE EDITION",
    isNew: true,
  },
  {
    id: 5,
    productName: "Chiffon Pleated Blouse",
    price: 160.00,
    stock: 20,
    description: "Semi-sheer silk chiffon blouse with delicate knife-pleated front bib, high Victorian neck tie, and mother-of-pearl buttons.",
    categoryId: 3,
    categoryName: "Tops & Blouses",
    imageUrl: "https://images.unsplash.com/photo-1534528741775-53994a69daeb?q=80&w=1000&auto=format&fit=crop",
    badge: null,
    isNew: false,
  },
  {
    id: 6,
    productName: "Aura Handcrafted Leather Mules",
    price: 225.00,
    stock: 10,
    description: "Sleek pointed-toe leather mules with a sculptural 75mm heel and cushioned lambskin footbed. Handcrafted in Florence.",
    categoryId: 4,
    categoryName: "Footwear & Accessories",
    imageUrl: "https://images.unsplash.com/photo-1543163521-1bf539c55dd2?q=80&w=1000&auto=format&fit=crop",
    badge: "NEW IN",
    isNew: true,
  }
];

export const mockCategories = [
  {
    id: 1,
    categoryName: "Dresses & Gowns",
    description: "Ethereal gowns, bias-cut silks, and structured event dresses.",
    imageUrl: "https://images.unsplash.com/photo-1595777457583-95e059d581b8?q=80&w=1000&auto=format&fit=crop",
    itemCount: 24,
  },
  {
    id: 2,
    categoryName: "Outerwear & Tailoring",
    description: "Italian velvet blazers, pure cashmere wrap coats, and tailored capes.",
    imageUrl: "https://images.unsplash.com/photo-1515886657613-9f3515b0c78f?q=80&w=1000&auto=format&fit=crop",
    itemCount: 18,
  },
  {
    id: 3,
    categoryName: "Tops & Blouses",
    description: "Delicate silk chiffon, corset tops, and Victorian necktie blouses.",
    imageUrl: "https://images.unsplash.com/photo-1534528741775-53994a69daeb?q=80&w=1000&auto=format&fit=crop",
    itemCount: 16,
  },
  {
    id: 4,
    categoryName: "Footwear & Accessories",
    description: "Sculptural heels, Italian leather clutches, and bespoke gold jewelry.",
    imageUrl: "https://images.unsplash.com/photo-1543163521-1bf539c55dd2?q=80&w=1000&auto=format&fit=crop",
    itemCount: 22,
  }
];

export const mockInitialCart = [
  {
    id: 1,
    productId: 1,
    productName: "Elysian Silk Evening Gown",
    categoryName: "Dresses & Gowns",
    price: 340.00,
    quantity: 1,
    imageUrl: "https://images.unsplash.com/photo-1595777457583-95e059d581b8?q=80&w=1000&auto=format&fit=crop"
  },
  {
    id: 2,
    productId: 2,
    productName: "Velvet Sculpted Blazer",
    categoryName: "Outerwear & Tailoring",
    price: 280.00,
    quantity: 1,
    imageUrl: "https://images.unsplash.com/photo-1539109136881-3be0616acf4b?q=80&w=1000&auto=format&fit=crop"
  }
];

export const mockOrders = [
  {
    id: 1,
    orderNumber: "ORD-9482",
    orderDate: "2026-08-20",
    totalAmount: 620.00,
    status: "Delivered",
    items: [
      {
        id: 1,
        orderId: 1,
        productId: 1,
        productName: "Elysian Silk Evening Gown",
        quantity: 1,
        price: 340.00,
        imageUrl: "https://images.unsplash.com/photo-1595777457583-95e059d581b8?q=80&w=1000&auto=format&fit=crop"
      },
      {
        id: 2,
        orderId: 1,
        productId: 2,
        productName: "Velvet Sculpted Blazer",
        quantity: 1,
        price: 280.00,
        imageUrl: "https://images.unsplash.com/photo-1539109136881-3be0616acf4b?q=80&w=1000&auto=format&fit=crop"
      }
    ]
  },
  {
    id: 2,
    orderNumber: "ORD-9310",
    orderDate: "2026-08-14",
    totalAmount: 195.00,
    status: "Processing",
    items: [
      {
        id: 3,
        orderId: 2,
        productId: 3,
        productName: "Lumière Satin Slip Dress",
        quantity: 1,
        price: 195.00,
        imageUrl: "https://images.unsplash.com/photo-1566174053879-31528523f8ae?q=80&w=1000&auto=format&fit=crop"
      }
    ]
  }
];

export const mockUser = {
  id: 1,
  firstName: "Aria",
  lastName: "Vance",
  email: "aria.vance@couture.com",
  phone: "+1 (555) 928-4821",
  customerProfile: {
    id: 1,
    address: "740 Park Avenue, Apt 12B",
    city: "New York",
    state: "NY",
    pincode: "10021",
    userId: 1
  }
};
