"use client";

import { type ReactNode, createContext, useContext } from "react";

import type { Frame } from "../_lib/site";

/**
 * What the Shell knows about the page, for client parts rendered deep inside it (the site nav in any hero,
 * the Copy as Markdown button): whether the frame is on, and the page as Markdown.
 */
type PageContextValue = { frame: Frame; markdown: string };

const PageContext = createContext<PageContextValue>({ frame: null, markdown: "" });

export function PageProvider({ value, children }: { value: PageContextValue; children: ReactNode }) {
	return <PageContext.Provider value={value}>{children}</PageContext.Provider>;
}

export function usePage(): PageContextValue {
	return useContext(PageContext);
}
