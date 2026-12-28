import { describe, expect, it } from "vitest";
import { maskText } from "./mask";

describe("原文の置換方法", () => {
    const entries = [
        { placeholder: "[PERSON_2]", original: "山田", type: "PERSON" as const },
        { placeholder: "[PERSON_1]", original: "山田太郎", type: "PERSON" as const },
        { placeholder: "[PHONE_1]", original: "090-8989-0909", type: "PHONE" as const },
    ];

    it("同じ原文は同じプレースホルダになる", () => {
        expect(maskText("山田太郎さんと山田太郎さんが話した", entries))
        .toBe("[PERSON_1]さんと[PERSON_1]さんが話した");
    });

    it("違うタイプの単語がすべて置き換わる", () => {
        expect(maskText("山田太郎さんの電話番号は090-8989-0909です", entries))
        .toBe("[PERSON_1]さんの電話番号は[PHONE_1]です")
    });

    it("置き換えるものがなければ文章は変わらない", () => {
        // 対応表にない文章は変わらない
        expect(maskText("今日は晴れです", [])).toBe("今日は晴れです");
        // 対応表が空なら文章はそのまま
        expect(maskText("今日は晴れです", entries)).toBe("今日は晴れです");
    });

    it("「山田」と「山田太郎」が両方あるとき、長い方を先に置き換えて壊れない", () => {
        expect(maskText("山田太郎さんと山田さんが話した", entries))
        .toBe("[PERSON_1]さんと[PERSON_2]さんが話した");
    });
});