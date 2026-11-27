import {
  Boxes,
  CreditCard,
  LayoutDashboard,
  Repeat,
  ScrollText,
  Settings,
  ShieldCheck,
  UserRound,
  Users,
  type LucideIcon,
} from "lucide-react";
import type { NavIcon } from "@/config/navigation";

export const NAV_ICONS: Record<NavIcon, LucideIcon> = {
  overview: LayoutDashboard,
  products: Boxes,
  users: UserRound,
  subscriptions: Repeat,
  payments: CreditCard,
  admins: Users,
  roles: ShieldCheck,
  audit: ScrollText,
  settings: Settings,
};
