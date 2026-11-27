"use client";

import { Group, RadioCard, RadioGroup, RadioIndicator, Stack, Text } from "@mantine/core";
import { useState } from "react";
import classes from "@/components/ui/ui.module.css";
import type { RoleOption } from "@/features/admins/types";

export function RoleSelect({ roles, error }: { roles: RoleOption[]; error?: string }) {
  const [value, setValue] = useState<string | null>(null);

  return (
    <RadioGroup label="Role" value={value} onChange={setValue} error={error} withAsterisk>
      <input type="hidden" name="roleId" value={value ?? ""} />
      <Stack gap="xs" mt={6}>
        {roles.map((role) => (
          <RadioCard key={role.id} value={role.id} className={classes.choice} px="sm" py={10}>
            <Group gap="sm" wrap="nowrap" align="flex-start">
              <RadioIndicator mt={2} />
              <div>
                <Text size="sm" fw={600}>
                  {role.name}
                </Text>
                {role.description && (
                  <Text size="xs" c="dimmed">
                    {role.description}
                  </Text>
                )}
              </div>
            </Group>
          </RadioCard>
        ))}
      </Stack>
    </RadioGroup>
  );
}
