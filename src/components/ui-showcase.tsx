"use client";

import { useTheme } from "@/components/theme-provider";
import {
  AccordionDemo,
  CarouselDemo,
  CommandPaletteDemo,
  ModalToastDemo,
  TabsDemo,
  type UiTheme,
} from "@/components/ui-patterns";

type UiShowcaseProps = {
  theme?: UiTheme;
};

export function UiShowcase({ theme }: Readonly<UiShowcaseProps>) {
  const { theme: globalTheme } = useTheme();
  const resolvedTheme = theme ?? globalTheme;

  return (
    <div className="space-y-6">
      <TabsDemo theme={resolvedTheme} />
      <CarouselDemo theme={resolvedTheme} />
      <AccordionDemo theme={resolvedTheme} />
      <ModalToastDemo theme={resolvedTheme} />
      <CommandPaletteDemo theme={resolvedTheme} />
    </div>
  );
}
