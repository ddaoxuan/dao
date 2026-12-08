export function SampleNote({ children = "Sample entries: the words here are placeholders for this prototype." }: { children?: React.ReactNode }) {
	return <p className="g-hand g-muted text-xl">{children}</p>;
}
