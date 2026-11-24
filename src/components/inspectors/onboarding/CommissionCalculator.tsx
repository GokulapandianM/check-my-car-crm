const MIN_COMMISSION = 40;
const MAX_COMMISSION = 90;
const ANNUAL_TDS_THRESHOLD = 30000;

export interface CommissionCalculatorProps {
  commissionPercent: number;
  onChange: (percent: number) => void;
  sampleBookingAmount?: number;
}

/** Live commission preview — native range input (source's own choice, no slider library needed) + a real-time earnings sentence. */
export function CommissionCalculator({
  commissionPercent,
  onChange,
  sampleBookingAmount = 1000,
}: CommissionCalculatorProps) {
  const earnings = Math.round((sampleBookingAmount * commissionPercent) / 100);

  return (
    <div>
      <label className="mb-2 block text-[13px] font-semibold">
        Commission % — <span className="text-primary">{commissionPercent}%</span>
      </label>
      <input
        type="range"
        min={MIN_COMMISSION}
        max={MAX_COMMISSION}
        value={commissionPercent}
        onChange={(e) => onChange(Number(e.target.value))}
        className="w-full accent-primary"
      />
      <p className="mt-2 text-[12.5px] text-muted-foreground">
        For a ₹{sampleBookingAmount.toLocaleString("en-IN")} booking, inspector earns{" "}
        <span className="font-semibold text-foreground">
          ₹{earnings.toLocaleString("en-IN")} ({commissionPercent}%)
        </span>
      </p>
      <p className="mt-1 text-[11px] text-muted-foreground">
        TDS is automatically applied if annual earnings exceed ₹{ANNUAL_TDS_THRESHOLD.toLocaleString("en-IN")}.
      </p>
    </div>
  );
}
