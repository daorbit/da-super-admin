import type { PlatformPermission } from "@da-orbit/platform-connector";
import { Badge, Box, Checkbox, Grid, GridCol, Group, InputWrapper, SimpleGrid, Stack, Text } from "@mantine/core";
import classes from "@/components/ui/ui.module.css";
import { PERMISSION_GROUPS, PERMISSION_INFO, permissionsInGroup } from "@/config/permissions";

type PermissionMatrixProps = {
  selected: PlatformPermission[];
  readOnly?: boolean;
  error?: string;
};

export function PermissionMatrix({ selected, readOnly = false, error }: PermissionMatrixProps) {
  const chosen = new Set(selected);
  return (
    <InputWrapper error={error}>
      <Box className={classes.divided}>
        {PERMISSION_GROUPS.map((group) => (
          <Grid key={group} px="md" py="md" gap="md">
            <GridCol span={{ base: 12, sm: 3 }}>
              <Text size="sm" fw={600}>
                {group}
              </Text>
            </GridCol>
            <GridCol span={{ base: 12, sm: 9 }}>
              <SimpleGrid cols={{ base: 1, md: 2 }} spacing="sm" verticalSpacing="sm">
                {permissionsInGroup(group).map((permission) => {
                  const info = PERMISSION_INFO[permission];
                  return (
                    <Checkbox
                      key={permission}
                      name="permissions"
                      value={permission}
                      defaultChecked={chosen.has(permission)}
                      disabled={readOnly}
                      label={
                        <Stack gap={2}>
                          <Group gap={6}>
                            <Text size="sm">{info.label}</Text>
                            {info.sensitive && (
                              <Badge size="xs" color="orange">
                                Sensitive
                              </Badge>
                            )}
                          </Group>
                          {!info.scoped && (
                            <Text size="xs" c="dimmed">
                              Applies to all products only
                            </Text>
                          )}
                        </Stack>
                      }
                    />
                  );
                })}
              </SimpleGrid>
            </GridCol>
          </Grid>
        ))}
      </Box>
    </InputWrapper>
  );
}
