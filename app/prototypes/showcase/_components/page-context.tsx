"use client";

import { type ReactNode, createContext, useContext } from "react";

/**
 * What the Shell knows about the page, for client parts rendered deep inside it (the Copy as Markdown button): the page as Markdown.
 */
type PageContextValue = { markdown: string };

const PageContext = createContext<PageContextValue>({ markdown: "" });

export function PageProvider({ value, children }: { value: PageContextValue; children: ReactNode }) {
	return <PageContext.Provider value={value}>{children}</PageContext.Provider>;
}

export function usePage(): PageContextValue {
	return useContext(PageContext);
}
