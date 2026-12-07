// Only facts from his public repos (github.com/ddaoxuan/nvim, github.com/ddaoxuan/dotfiles).
// Anything not known yet is a `fill` item: a quiet "to come" placeholder.

export type UsesItem =
	| { kind: "item"; name: string; line: string; link?: { label: string; href: string } }
	| { kind: "fill"; text: string };

export type UsesCategory = { id: string; label: string; items: UsesItem[] };

const NVIM = { label: "ddaoxuan/nvim", href: "https://github.com/ddaoxuan/nvim" };
const DOTFILES = { label: "ddaoxuan/dotfiles", href: "https://github.com/ddaoxuan/dotfiles" };

export const DESK_SLOTS = [
	{ id: "desk-1", alt: "The whole desk from the front: display, laptop, keyboard and lighting." },
	{ id: "desk-2", alt: "A close-up of the keyboard and mouse." },
	{ id: "desk-3", alt: "Neovim and tmux open on the display." },
] as const;

export const USES: UsesCategory[] = [
	{
		id: "hardware",
		label: "Hardware",
		items: [
			{ kind: "fill", text: "Laptop to come" },
			{ kind: "fill", text: "Display to come" },
			{ kind: "fill", text: "Keyboard and mouse to come" },
		],
	},
	{
		id: "editor",
		label: "Editor",
		items: [
			{ kind: "item", name: "Neovim", line: "My editor, configured in Lua. The config is public.", link: NVIM },
			{ kind: "item", name: "lazy.nvim", line: "The plugin manager the config is built on." },
			{ kind: "item", name: "Telescope", line: "A fuzzy finder for files, text and more." },
			{ kind: "item", name: "Harpoon", line: "Marks a handful of files to jump between." },
			{ kind: "item", name: "Treesitter", line: "Syntax-aware highlighting and text objects." },
			{ kind: "item", name: "LSP config", line: "Language server setup for diagnostics, definitions and code actions." },
			{ kind: "item", name: "conform.nvim", line: "A formatter runner." },
			{ kind: "item", name: "nvim-lint", line: "Runs linters and shows their results in the editor." },
			{ kind: "item", name: "gitsigns", line: "Git changes in the sign column." },
			{ kind: "item", name: "vim-fugitive", line: "Git commands from inside Neovim." },
			{ kind: "item", name: "which-key", line: "Shows the available key bindings as you type." },
			{ kind: "item", name: "snacks.nvim", line: "A collection of small utility plugins." },
			{ kind: "item", name: "render-markdown", line: "Renders Markdown inside the buffer." },
			{ kind: "item", name: "grug-far", line: "Search and replace across files." },
			{ kind: "item", name: "zen-mode", line: "A distraction-free editing view." },
			{
				kind: "item",
				name: "tokyonight",
				line: "The colour scheme in use. Gruvbox, kanagawa, everforest, vesper and yugen are installed too.",
			},
		],
	},
	{
		id: "terminal",
		label: "Terminal",
		items: [
			{ kind: "fill", text: "Terminal emulator to come" },
			{ kind: "item", name: "tmux", line: "A terminal multiplexer for sessions, windows and panes.", link: DOTFILES },
			{ kind: "item", name: "zsh", line: "The shell.", link: DOTFILES },
			{ kind: "item", name: "Dotfiles", line: "The configuration lives in a public repo.", link: DOTFILES },
		],
	},
	{
		id: "agents",
		label: "Agents and AI tooling",
		items: [
			{ kind: "fill", text: "Agents I use day to day, to come" },
			{ kind: "fill", text: "AI tools outside the editor, to come" },
		],
	},
	{
		id: "apps",
		label: "Apps",
		items: [{ kind: "fill", text: "Apps I use every day, to come" }],
	},
];
