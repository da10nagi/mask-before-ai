export type Phase = "input" | "select" | "result";

const STEPS: { phase: Phase; label: string }[] = [
  { phase: "input", label: "入力" },
  { phase: "select", label: "マスク" },
  { phase: "result", label: "結果" },
];

// Tailwindがクラス名を検出できるように、省略せずに書く
const PILL_POSITION: Record<Phase, string> = {
  input: "translate-x-0",
  select: "translate-x-full",
  result: "translate-x-[200%]",
};

type StepSwitchProps = {
  phase: Phase;
  onBack: (phase: Phase) => void;
};

// 現在のステップを示すスイッチ。押して移動できるのは戻る方向だけ
export function StepSwitch({ phase, onBack }: StepSwitchProps) {
  const currentIndex = STEPS.findIndex((step) => step.phase === phase);

  return (
    <nav aria-label="ステップ" className="w-full rounded-full border border-black p-1">
      <div className="relative grid grid-cols-3">
        <span
          aria-hidden="true"
          className={`absolute inset-y-0 left-0 w-1/3 rounded-full bg-black transition-transform duration-300 motion-reduce:transition-none ${PILL_POSITION[phase]}`}
        />
        {STEPS.map((step, index) => (
          <button
            key={step.phase}
            type="button"
            onClick={() => onBack(step.phase)}
            disabled={index >= currentIndex}
            aria-current={index === currentIndex ? "step" : undefined}
            className={`relative rounded-full py-1.5 text-sm transition-colors duration-300 ${
              index === currentIndex
                ? "font-bold text-white"
                : index < currentIndex
                  ? "cursor-pointer text-black hover:underline"
                  : "cursor-not-allowed text-gray-400"
            }`}
          >
            {step.label}
          </button>
        ))}
      </div>
    </nav>
  );
}
