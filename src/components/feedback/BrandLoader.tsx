import { Text } from "@mantine/core";
import Image from "next/image";
import classes from "@/components/ui/ui.module.css";
import { site } from "@/config/site";

export function BrandLoader({ label = "Loading…" }: { label?: string }) {
  return (
    <div className={classes.brandLoader} role="status" aria-live="polite">
      <div className={classes.brandLoaderMark}>
        <span className={classes.brandLoaderRing} aria-hidden />
        <Image src={site.logo} alt="" width={40} height={40} priority className={classes.brandLoaderLogo} />
      </div>
      <Text size="sm" c="dimmed">
        {label}
      </Text>
    </div>
  );
}
