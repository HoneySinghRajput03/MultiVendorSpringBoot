import {
  LayoutDashboard,
  Users,
  Package,
  FolderTree,
  ShoppingCart,
  ShoppingBag,
  UserCircle,
} from "lucide-react";

const sidebarMenu = [
  {
    title: "Dashboard",
    path: "/",
    icon: LayoutDashboard,
  },
  {
    title: "Users",
    path: "/users",
    icon: Users,
  },
  {
    title: "Products",
    path: "/products",
    icon: Package,
  },
  {
    title: "Categories",
    path: "/categories",
    icon: FolderTree,
  },
  {
    title: "Orders",
    path: "/orders",
    icon: ShoppingBag,
  },
  {
    title: "Cart",
    path: "/cart",
    icon: ShoppingCart,
  },
  {
    title: "Profile",
    path: "/profile",
    icon: UserCircle,
  },
];

export default sidebarMenu;