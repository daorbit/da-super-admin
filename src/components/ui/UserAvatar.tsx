"use client";

import { Avatar, type AvatarProps } from "@mantine/core";
import { useCallback, useState } from "react";
import { initialsOf } from "@/lib/initials";

type UserAvatarProps = Omit<AvatarProps, "src" | "children"> & { src?: string | null; name: string };

export function UserAvatar({ src, name, ...props }: UserAvatarProps) {
  const [failedSrc, setFailedSrc] = useState<string | null>(null);
  const usable = src && src !== failedSrc ? src : null;

  const watch = useCallback(
    (image: HTMLImageElement | null) => {
      if (image && image.complete && image.naturalWidth === 0) setFailedSrc(image.getAttribute("src"));
    },
    [],
  );

  return (
    <Avatar
      src={usable}
      alt=""
      radius="xl"
      color="brand"
      variant="light"
      imageProps={{ referrerPolicy: "no-referrer", loading: "lazy", ref: watch, onError: () => setFailedSrc(usable) }}
      {...props}
    >
      {initialsOf(name)}
    </Avatar>
  );
}
