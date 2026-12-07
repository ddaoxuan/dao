import { Github, Linkedin, Mail, Twitter, type LucideIcon } from "lucide-react";

import type { LinkKind } from "../_data/site";

// Shared by the server page and the client shell, so it lives outside "use client".
export const linkIcons: Record<LinkKind, LucideIcon> = {
	github: Github,
	linkedin: Linkedin,
	x: Twitter,
	email: Mail,
};
