import { UserRole } from "@/lib/models/types";

export type NavItem = {
  href: string;
  label: string;
  icon: string;
  adminOnly?: boolean;
  staffOnly?: boolean;
};

export const NAV_ITEMS: NavItem[] = [
  { href: "/", label: "Dashboard", icon: "◫", adminOnly: true },
  { href: "/", label: "Point of sale", icon: "◎", staffOnly: true },
  { href: "/admin/menu", label: "Menu management", icon: "☰", adminOnly: true },
  { href: "/admin/staff", label: "Staff accounts", icon: "👤", adminOnly: true },
  { href: "/operating-costs", label: "Operating costs", icon: "₨" },
];

export function navForRole(role: UserRole): NavItem[] {
  return NAV_ITEMS.filter((item) => {
    if (item.adminOnly && role !== "admin") return false;
    if (item.staffOnly && role !== "staff") return false;
    return true;
  });
}
