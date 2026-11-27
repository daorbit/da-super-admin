import { ThemeIcon } from "@mantine/core";
import { Magnet, type LucideIcon } from "lucide-react";
import Image from "next/image";
import classes from "@/components/ui/ui.module.css";
import { productColor, productLogo } from "@/config/products";

const PRODUCT_ICONS: Record<string, LucideIcon> = { "da-forms": Magnet };

export function ProductMark({ productKey, name, size = 20 }: { productKey: string; name: string; size?: number }) {
  const logo = productLogo(productKey);
  if (logo) return <Image src={logo} alt="" width={size} height={size} className={classes.productLogo} aria-hidden />;

  const Icon = PRODUCT_ICONS[productKey];
  return (
    <ThemeIcon aria-hidden variant="light" color={productColor(productKey)} size={size} radius={Math.round(size / 3.5)} fz={Math.round(size * 0.5)} className={classes.productMark}>
      {Icon ? <Icon size={Math.round(size * 0.6)} strokeWidth={2.2} /> : name.charAt(0).toUpperCase()}
    </ThemeIcon>
  );
}
