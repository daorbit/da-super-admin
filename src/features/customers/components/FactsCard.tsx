import { Box, Grid, GridCol, Text } from "@mantine/core";
import { Card, CardHeader } from "@/components/ui/Card";
import classes from "@/components/ui/ui.module.css";

export function FactsCard({ title, facts }: { title: string; facts: { label: string; value: string }[] }) {
  return (
    <Card>
      <CardHeader title={title} />
      <Box className={classes.divided} px="md">
        {facts.map((fact) => (
          <Grid key={fact.label} gap="sm" py={10}>
            <GridCol span={5}>
              <Text size="sm" c="dimmed">
                {fact.label}
              </Text>
            </GridCol>
            <GridCol span={7}>
              <Text size="sm" lineClamp={3}>
                {fact.value}
              </Text>
            </GridCol>
          </Grid>
        ))}
      </Box>
    </Card>
  );
}
