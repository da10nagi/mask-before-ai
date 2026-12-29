export type Phase = "input" | "select" | "result" | "restore";

const STEPS: Phase[] = ["input", "select", "result", "restore"];

// Tailwindがクラス名を検出できるように、省略せずに書く
const PILL_POSITION: Record<Phase, string> = {
  input: "translate-x-0",
  select: "translate-x-full",
  result: "translate-x-[200%]",
  restore: "translate-x-[300%]",
};

type StepSwitchProps = {
  phase: Phase;
  label: string;
  stepLabels: Record<Phase, string>;
  onMove: (phase: Phase) => void;
};

// 現在のステップを示すスイッチ。押すとどの画面へも移動できる
// 枠線を内側の影で描き、現在地のピルを重ねて隙間をなくす
export function StepSwitch({ phase, label, stepLabels, onMove }: StepSwitchProps) {
  return (
    <nav aria-label={label} className="w-full rounded-full inset-ring inset-ring-black">
      <div className="relative grid grid-cols-4">
        <span
          aria-hidden="true"
          className={`absolute inset-y-0 left-0 w-1/4 rounded-full bg-black transition-transform duration-300 motion-reduce:transition-none ${PILL_POSITION[phase]}`}
        />
        {STEPS.map((step) => (
          <button
            key={step}
            type="button"
            onClick={() => step !== phase && onMove(step)}
            aria-current={step === phase ? "step" : undefined}
            className={`relative rounded-full py-2.5 text-sm transition-colors duration-300 ${
              step === phase ? "font-bold text-white" : "cursor-pointer text-black hover:underline"
            }`}
          >
            {stepLabels[step]}
          </button>
        ))}
      </div>
    </nav>
  );
}
