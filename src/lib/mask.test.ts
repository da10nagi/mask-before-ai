import { describe, expect, it } from "vitest";
import { isCrossing, maskText, restoreText, splitByOriginals, splitByPlaceholders } from "./mask";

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

    it("プレースホルダの中身と同じ文字を登録しても、プレースホルダは壊れない", () => {
        expect(maskText("090-8989-0909と1とPERSONと山田太郎", [
            ...entries,
            { placeholder: "[OTHER_1]", original: "1", type: "OTHER" },
            { placeholder: "[OTHER_2]", original: "PERSON", type: "OTHER" },
        ])).toBe("[PHONE_1]と[OTHER_1]と[OTHER_2]と[PERSON_1]");
    });

    it("会社は[COMPANY_1]の形式で置き換わる", () => {
        expect(maskText("株式会社青空の山田太郎さん", [
            ...entries,
            { placeholder: "[COMPANY_1]", original: "株式会社青空", type: "COMPANY" },
        ])).toBe("[COMPANY_1]の[PERSON_1]さん");
    });
});

describe("登録済みの部分の分割", () => {
    it("すべての出現箇所を登録済みとして分ける", () => {
        const entries = [{ placeholder: "[OTHER_1]", original: "A(1)", type: "OTHER" as const }];
        expect(splitByOriginals("A(1)とA(1)\n終", entries)).toEqual([
            { text: "A(1)", masked: true },
            { text: "と", masked: false },
            { text: "A(1)", masked: true },
            { text: "\n終", masked: false },
        ]);
    });

    it("対応表が空なら全体が未登録になる", () => {
        expect(splitByOriginals("晴れ", [])).toEqual([{ text: "晴れ", masked: false }]);
    });
});

describe("AIの回答の復元", () => {
    const entries = [
        { placeholder: "[PERSON_1]", original: "山田太郎", type: "PERSON" as const },
        { placeholder: "[COMPANY_1]", original: "株式会社青空", type: "COMPANY" as const },
    ];

    it("プレースホルダが原文に戻る", () => {
        expect(restoreText("[COMPANY_1]の[PERSON_1]様", entries)).toBe("株式会社青空の山田太郎様");
    });

    it("同じプレースホルダが複数回出てきても全部戻る", () => {
        expect(restoreText("[PERSON_1]と[PERSON_1]\n[PERSON_1]", entries))
        .toBe("山田太郎と山田太郎\n山田太郎");
    });

    it("対応表にないプレースホルダはそのまま残る", () => {
        // [PERSON_1] と前方が同じ番号も、別のプレースホルダとして扱う
        expect(restoreText("[PERSON_1]と[PERSON_9]と[PERSON_10]", entries))
        .toBe("山田太郎と[PERSON_9]と[PERSON_10]");
    });

    it("対応表が空なら入力がそのまま返る", () => {
        expect(restoreText("[PERSON_1]さん、こんにちは", [])).toBe("[PERSON_1]さん、こんにちは");
        expect(restoreText("", [])).toBe("");
    });

    it("原文にプレースホルダや置換の特殊文字と同じ文字があっても壊れない", () => {
        expect(restoreText("[OTHER_1]と[PERSON_1]", [
            ...entries,
            { placeholder: "[OTHER_1]", original: "$&[PERSON_1]", type: "OTHER" },
        ])).toBe("$&[PERSON_1]と山田太郎");
    });

    it("復元した部分と、戻せなかった部分を分ける", () => {
        expect(splitByPlaceholders("[PERSON_1]と[PERSON_9]", entries)).toEqual([
            { text: "山田太郎", kind: "restored" },
            { text: "と", kind: "text" },
            { text: "[PERSON_9]", kind: "unknown" },
        ]);
    });
});

describe("交差の判定", () => {
    const text = "山田太郎さんと佐藤さん";

    it("山田太郎と山田を両方登録できる", () => {
        const names = "山田太郎とか山田花子とかいう山田という苗字は";
        expect(isCrossing(names, "山田太郎", "山田")).toBe(false);
        expect(isCrossing(names, "山田", "山田太郎")).toBe(false);
        expect(maskText(names, [
            { placeholder: "[PERSON_1]", original: "山田太郎", type: "PERSON" },
            { placeholder: "[PERSON_2]", original: "山田花子", type: "PERSON" },
            { placeholder: "[PERSON_3]", original: "山田", type: "PERSON" },
        ])).toBe("[PERSON_1]とか[PERSON_2]とかいう[PERSON_3]という苗字は");
    });

    it("原文の中で一部だけ重なると交差する", () => {
        expect(isCrossing(text, "山田", "田太郎")).toBe(true);
        expect(isCrossing(text, "田太郎", "山田")).toBe(true);
    });

    it("包含関係でも、別の箇所で一部だけ重なれば交差する", () => {
        expect(isCrossing("山田山田", "山田", "田山田")).toBe(true);
    });

    it("離れていれば交差しない", () => {
        expect(isCrossing(text, "山田", "佐藤")).toBe(false);
        expect(isCrossing(text, "山田", "太郎")).toBe(false);
    });
});
