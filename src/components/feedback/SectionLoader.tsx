import { Loader } from "@mantine/core";
import { Card, CardHeader } from "@/components/ui/Card";
import classes from "@/components/ui/ui.module.css";

export function SectionLoader({ title, plain = false }: { title: string; plain?: boolean }) {
  const spinner = (
    <div className={classes.sectionLoader}>
      <Loader size="sm" />
    </div>
  );
  if (plain) {
    return (
      <div aria-busy aria-label={`Loading ${title}`}>
        {spinner}
      </div>
    );
  }
  return (
    <Card aria-busy aria-label={`Loading ${title}`}>
      <CardHeader title={title} />
      {spinner}
    </Card>
  );
}
