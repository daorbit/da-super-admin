import { Card, CardHeader } from "@/components/ui/Card";
import { FactsList, type Fact } from "@/components/ui/FactsList";

export type { Fact };

export function FactsCard({ title, description, facts }: { title: string; description?: string; facts: Fact[] }) {
  return (
    <Card>
      <CardHeader title={title} description={description} />
      <FactsList facts={facts} />
    </Card>
  );
}
