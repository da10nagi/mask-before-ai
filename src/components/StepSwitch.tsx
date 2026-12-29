export type Phase = "input" | "select" | "result";

const STEPS: Phase[] = ["input", "select", "result"];

// Tailwindがクラス名を検出できるように、省略せずに書く
const PILL_POSITION: Record<Phase, string> = {
  input: "translate-x-0",
  select: "translate-x-full",
  result: "translate-x-[200%]",
};

type StepSwitchProps = {
  phase: Phase;
  label: string;
  stepLabels: Record<Phase, string>;
  onBack: (phase: Phase) => void;
};

// 現在のステップを示すスイッチ。押して移動できるのは戻る方向だけ
// 枠線を内側の影で描き、現在地のピルを重ねて隙間をなくす
export function StepSwitch({ phase, label, stepLabels, onBack }: StepSwitchProps) {
  const currentIndex = STEPS.indexOf(phase);

  return (
    <nav aria-label={label} className="w-full rounded-full inset-ring inset-ring-black">
      <div className="relative grid grid-cols-3">
        <span
          aria-hidden="true"
          className={`absolute inset-y-0 left-0 w-1/3 rounded-full bg-black transition-transform duration-300 motion-reduce:transition-none ${PILL_POSITION[phase]}`}
        />
        {STEPS.map((step, index) => (
          <button
            key={step}
            type="button"
            onClick={() => onBack(step)}
            disabled={index >= currentIndex}
            aria-current={index === currentIndex ? "step" : undefined}
            className={`relative rounded-full py-2.5 text-sm transition-colors duration-300 ${
              index === currentIndex
                ? "font-bold text-white"
                : index < currentIndex
                  ? "cursor-pointer text-black hover:underline"
                  : "cursor-not-allowed text-gray-400"
            }`}
          >
            {stepLabels[step]}
          </button>
        ))}
      </div>
    </nav>
  );
}
