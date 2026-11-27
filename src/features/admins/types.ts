import type { ScopeOption } from "@/components/forms/ScopePicker";

export type RoleOption = { id: string; name: string; description: string };

export type AdminFormOptions = { roles: RoleOption[]; products: ScopeOption[] };
