"use client";

import { Select } from "@mantine/core";
import type { RoleOption } from "@/features/admins/types";

export function RoleSelect({ roles, error }: { roles: RoleOption[]; error?: string }) {
  return (
    <Select
      label="Role"
      name="roleId"
      required
      placeholder="Choose a role"
      error={error}
      data={roles.map((role) => ({ value: role.id, label: role.name }))}
      comboboxProps={{ withinPortal: true }}
    />
  );
}
