import { Box, Grid, GridCol, Text } from "@mantine/core";
import type { ReactNode } from "react";
import { Card, CardHeader } from "@/components/ui/Card";
import classes from "@/components/ui/ui.module.css";

export type Fact = { label: string; value: ReactNode };

export function FactsCard({ title, description, facts }: { title: string; description?: string; facts: Fact[] }) {
  return (
    <Card>
      <CardHeader title={title} description={description} />
      <Box className={classes.divided} px="md">
        {facts.map((fact) => (
          <Grid key={fact.label} gap="sm" py={10} align="center">
            <GridCol span={5}>
              <Text size="sm" c="dimmed">
                {fact.label}
              </Text>
            </GridCol>
            <GridCol span={7}>{typeof fact.value === "string" ? <Text size="sm" lineClamp={3}>{fact.value}</Text> : fact.value}</GridCol>
          </Grid>
        ))}
      </Box>
    </Card>
  );
}
