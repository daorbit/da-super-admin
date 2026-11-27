"use client";

import { notifications } from "@mantine/notifications";
import { CircleAlert, CircleCheck, Info } from "lucide-react";

const ICON_SIZE = 18;

export const notify = {
  success: (message: string) =>
    notifications.show({ message, color: "teal", icon: <CircleCheck size={ICON_SIZE} />, withBorder: true }),
  error: (message: string) =>
    notifications.show({ message, color: "red", icon: <CircleAlert size={ICON_SIZE} />, withBorder: true, autoClose: 6000 }),
  info: (message: string) => notifications.show({ message, color: "brand", icon: <Info size={ICON_SIZE} />, withBorder: true }),
};
