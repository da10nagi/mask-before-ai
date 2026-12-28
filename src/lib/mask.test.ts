import { describe, expect, it } from "vitest";
import { maskText } from "./mask";

describe("原文の置換方法", () => {
    const entries = [
        { placeholder: "[PERSON_1]", original: "山田太郎", type: "PERSON" as const },
    ]

    it("同じ原文は同じプレースホルダになる", () => {
        expect(maskText("山田太郎さんと山田太郎さんが話した", entries))
        .toBe("[PERSON_1]さんと[PERSON_1]さんが話した");
    });
});