import {
  Table as MantineTable,
  TableScrollContainer,
  TableTbody,
  TableTd,
  TableTh,
  TableThead,
  TableTr,
  type TableTdProps,
  type TableThProps,
} from "@mantine/core";
import type { ReactNode } from "react";
import classes from "@/components/ui/ui.module.css";

export function Table({ children, minWidth = 640 }: { children: ReactNode; minWidth?: number }) {
  return (
    <TableScrollContainer minWidth={minWidth}>
      <MantineTable>{children}</MantineTable>
    </TableScrollContainer>
  );
}

export const THead = TableThead;
export const TBody = TableTbody;
export const Tr = TableTr;

export function Th({ children, ...props }: TableThProps) {
  return (
    <TableTh className={classes.th} {...props}>
      {children}
    </TableTh>
  );
}

export function Td(props: TableTdProps) {
  return <TableTd {...props} />;
}
