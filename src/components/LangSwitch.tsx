import type { Lang } from "../lib/messages";

const LANGS: { lang: Lang; label: string }[] = [
  { lang: "ja", label: "JA" },
  { lang: "en", label: "EN" },
];

type LangSwitchProps = {
  lang: Lang;
  label: string;
  onChange: (lang: Lang) => void;
};

// 表示言語のスイッチ。枠線を内側の影で描き、選択中のピルを重ねて隙間をなくす
export function LangSwitch({ lang, label, onChange }: LangSwitchProps) {
  return (
    <div role="group" aria-label={label} className="rounded-full inset-ring inset-ring-black">
      <div className="relative grid grid-cols-2">
        <span
          aria-hidden="true"
          className={`absolute inset-y-0 left-0 w-1/2 rounded-full bg-black transition-transform duration-300 motion-reduce:transition-none ${
            lang === "ja" ? "translate-x-0" : "translate-x-full"
          }`}
        />
        {LANGS.map((item) => (
          <button
            key={item.lang}
            type="button"
            // フォーカスを移さず、原文の選択ハイライトを残す
            onMouseDown={(event) => event.preventDefault()}
            onClick={() => onChange(item.lang)}
            aria-pressed={item.lang === lang}
            className={`relative cursor-pointer rounded-full px-3 py-1.5 text-xs transition-colors duration-300 ${
              item.lang === lang ? "font-bold text-white" : "text-black hover:underline"
            }`}
          >
            {item.label}
          </button>
        ))}
      </div>
    </div>
  );
}
