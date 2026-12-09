import { createContext } from "react";

export type TabsVariant = "underline" | "pills" | "filing";

export const TabsVariantContext = createContext<TabsVariant>("underline");

// TabsList `scrollable` is shared with its triggers so a keyboard-focused tab
// can scroll itself into view inside the list (horizontal only).
export const TabsScrollableContext = createContext(false);

// TabsList `fullWidth`: equal-share tabs that fill the list.
export const TabsFullWidthContext = createContext(false);

// TabsList `triggerMaxWidth`: the default label cap for every trigger in the list.
export const TabsMaxWidthContext = createContext<string | undefined>(undefined);

// TabsList `indicator="slide"`: the list draws the active underline, so triggers must not.
export const TabsSlideContext = createContext(false);
