export type MaskType = "PERSON" | "PHONE" | "EMAIL" | "ADDRESS" | "OTHER";

export type MaskEntry = {
    placeholder: string;
    original: string;
    type: MaskType;
};

export function maskText(text: string, entries: MaskEntry[]): string {
    let maskedText = text;
    const sortedEntries = sortEntries(entries);
    for (const entry of sortedEntries){
        maskedText = maskedText.replaceAll(entry.original, entry.placeholder);
    }
    return maskedText;
}

export function sortEntries(entries: MaskEntry[]): MaskEntry[] {
    const sortedEntries = [...entries].sort(
        (a, b) => b.original.length - a.original.length
    );
    return sortedEntries;
}