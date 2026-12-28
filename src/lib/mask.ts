export type MaskType = "PERSON" | "PHONE" | "EMAIL" | "ADDRESS" | "OTHER";

export type MaskEntry = {
    placeholder: string;
    original: string;
    type: MaskType;
};

export function maskText(text: string, entries: MaskEntry[]): string {
    let maskedText = text;
    for (const entry of entries){
        maskedText = maskedText.replaceAll(entry.original, entry.placeholder);
    }
    return maskedText;
}