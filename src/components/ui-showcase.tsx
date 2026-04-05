"use client";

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

export function UiShowcase({ theme = "sky" }: UiShowcaseProps) {
  return (
    <div className="space-y-6">
      <TabsDemo theme={theme} />
      <CarouselDemo theme={theme} />
      <AccordionDemo theme={theme} />
      <ModalToastDemo theme={theme} />
      <CommandPaletteDemo theme={theme} />
    </div>
  );
}
