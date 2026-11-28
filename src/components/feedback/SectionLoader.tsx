import { Loader } from "@mantine/core";
import { Card, CardHeader } from "@/components/ui/Card";
import classes from "@/components/ui/ui.module.css";

export function SectionLoader({ title }: { title: string }) {
  return (
    <Card aria-busy aria-label={`Loading ${title}`}>
      <CardHeader title={title} />
      <div className={classes.sectionLoader}>
        <Loader size="sm" />
      </div>
    </Card>
  );
}
