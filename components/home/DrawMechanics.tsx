const tiers = [
  {
    match: "5 numbers",
    share: "40%",
    label: "Jackpot",
    note: "Rolls over if unclaimed",
    color: "emerald",
  },
  {
    match: "4 numbers",
    share: "35%",
    label: "Major prize",
    note: "Split among all winners",
    color: "blue",
  },
  {
    match: "3 numbers",
    share: "25%",
    label: "Minor prize",
    note: "Split among all winners",
    color: "violet",
  },
];

export default function DrawMechanics() {
  return (
    <section className="py-24 px-4 bg-slate-950">
      <div className="max-w-5xl mx-auto">
        <div className="text-center mb-16">
          <h2 className="text-4xl font-bold text-white mb-4">
            Prize pool breakdown
          </h2>
          <p className="text-slate-400 text-lg max-w-xl mx-auto">
            Every subscription contributes to the prize pool. Here&apos;s how
            winnings are distributed each month.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-12">
          {tiers.map((tier) => (
            <div
              key={tier.match}
              className="bg-slate-900 border border-slate-700 rounded-2xl p-6 text-center"
            >
              <div
                className={`text-5xl font-bold mb-2 ${
                  tier.color === "emerald"
                    ? "text-emerald-400"
                    : tier.color === "blue"
                      ? "text-blue-400"
                      : "text-violet-400"
                }`}
              >
                {tier.share}
              </div>
              <div className="text-white font-semibold mb-1">{tier.label}</div>
              <div className="text-sm text-slate-500 mb-3">
                Match {tier.match}
              </div>
              <div className="text-xs text-slate-600 bg-slate-800 rounded-lg px-3 py-1.5">
                {tier.note}
              </div>
            </div>
          ))}
        </div>

        {/* Draw explanation */}
        <div className="bg-slate-900 border border-slate-700 rounded-2xl p-6 md:p-8">
          <h3 className="text-lg font-semibold text-white mb-4">
            How the draw works
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm text-slate-400">
            <div className="flex gap-3">
              <span className="text-emerald-400 font-bold shrink-0">→</span>
              <span>
                Each month, 5 numbers are randomly drawn from the Stableford
                range (1–45)
              </span>
            </div>
            <div className="flex gap-3">
              <span className="text-emerald-400 font-bold shrink-0">→</span>
              <span>
                Your latest 5 golf scores are compared against the drawn numbers
              </span>
            </div>
            <div className="flex gap-3">
              <span className="text-emerald-400 font-bold shrink-0">→</span>
              <span>
                Match 3 or more numbers to win a share of that tier&apos;s prize
                pool
              </span>
            </div>
            <div className="flex gap-3">
              <span className="text-emerald-400 font-bold shrink-0">→</span>
              <span>
                The jackpot grows each month it goes unclaimed — bigger wins for
                lucky players
              </span>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
