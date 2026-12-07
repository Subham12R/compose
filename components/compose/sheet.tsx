"use client";

import type { ComponentProps } from "react";
import {
  Drawer,
  DrawerBackdrop,
  DrawerClose as Close,
  DrawerContent,
  DrawerDescription,
  DrawerTitle,
  DrawerTrigger,
} from "@/components/compose/drawer";

/** ComposeUI Sheet: a side panel for inspectors and settings, built on the Drawer. */

function Sheet({ side = "right", ...props }: ComponentProps<typeof Drawer>) {
  return <Drawer side={side} {...props} />;
}

function SheetContent(props: ComponentProps<typeof DrawerContent>) {
  return <DrawerContent grip={false} {...props} />;
}

export {
  Sheet,
  DrawerBackdrop as SheetBackdrop,
  Close as SheetClose,
  SheetContent,
  DrawerDescription as SheetDescription,
  DrawerTitle as SheetTitle,
  DrawerTrigger as SheetTrigger,
};
