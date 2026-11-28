import { ThemeIcon } from "@mantine/core";
import Image from "next/image";
import classes from "@/components/ui/ui.module.css";
import { productColor, productLogo } from "@/config/products";

export function ProductMark({ productKey, name, size = 20 }: { productKey: string; name: string; size?: number }) {
  const logo = productLogo(productKey);
  if (logo) return <Image src={logo} alt="" width={size} height={size} className={classes.productLogo} aria-hidden />;

  return (
    <ThemeIcon aria-hidden variant="light" color={productColor(productKey)} size={size} radius={Math.round(size / 3.5)} fz={Math.round(size * 0.5)} className={classes.productMark}>
      {name.charAt(0).toUpperCase()}
    </ThemeIcon>
  );
}
