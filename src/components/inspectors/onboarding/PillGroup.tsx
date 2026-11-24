import { cn } from "@/lib/utils/cn";

interface PillGroupBaseProps {
  options: string[];
  className?: string;
}

interface PillGroupSingleProps extends PillGroupBaseProps {
  multi?: false;
  value: string;
  onChange: (value: string) => void;
}

interface PillGroupMultiProps extends PillGroupBaseProps {
  multi: true;
  value: string[];
  onChange: (value: string[]) => void;
}

export type PillGroupProps = PillGroupSingleProps | PillGroupMultiProps;

// Source's own pill() style: red border+fill when active, gray-line
// border+white when not. One generic component covers every pill-select
// use in onboarding (gender, account type, specialization, languages,
// assigned cities) instead of a same-shaped file per field.
export function PillGroup(props: PillGroupProps) {
  const { options, className } = props;

  function isActive(option: string): boolean {
    return props.multi ? props.value.includes(option) : props.value === option;
  }

  function handleClick(option: string) {
    if (props.multi) {
      const next = props.value.includes(option)
        ? props.value.filter((v) => v !== option)
        : [...props.value, option];
      props.onChange(next);
    } else {
      props.onChange(option);
    }
  }

  return (
    <div className={cn("flex flex-wrap gap-2", className)}>
      {options.map((option) => {
        const active = isActive(option);
        return (
          <button
            key={option}
            type="button"
            aria-pressed={active}
            onClick={() => handleClick(option)}
            className={cn(
              "h-10 rounded-full border-[1.5px] px-4 text-[13px] font-semibold transition-colors",
              active
                ? "border-primary bg-primary text-white"
                : "border-border bg-white text-foreground hover:border-foreground/40"
            )}
          >
            {option}
          </button>
        );
      })}
    </div>
  );
}
