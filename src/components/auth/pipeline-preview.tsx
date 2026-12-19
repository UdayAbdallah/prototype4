type Stage = { name: string; count: number };

const stages: Stage[] = [
  { name: "Lead", count: 24 },
  { name: "Contacted", count: 18 },
  { name: "Proposal", count: 11 },
  { name: "Negotiation", count: 7 },
  { name: "Won", count: 5 },
];

const maxCount = Math.max(...stages.map((stage) => stage.count));

/** Decorative preview of the deals pipeline, shown on the login brand panel. */
export function PipelinePreview() {
  return (
    <ul aria-hidden="true" className="space-y-3">
      {stages.map((stage) => (
        <li key={stage.name} className="flex items-center gap-4 text-sm">
          <span className="w-24 text-teal-200">{stage.name}</span>
          <div className="h-2 flex-1 rounded-full bg-teal-900">
            <div
              className="h-2 rounded-full bg-teal-400"
              style={{ width: `${(stage.count / maxCount) * 100}%` }}
            />
          </div>
          <span className="w-6 text-right tabular-nums text-teal-200">
            {stage.count}
          </span>
        </li>
      ))}
    </ul>
  );
}
