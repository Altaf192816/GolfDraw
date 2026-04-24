const steps = [
  {
    number: "01",
    title: "Subscribe",
    description:
      "Choose a monthly or yearly plan. A portion of your subscription goes directly to your chosen charity.",
  },
  {
    number: "02",
    title: "Enter your scores",
    description:
      "Log your last 5 Stableford golf scores (1–45). Your scores are your draw entries — the better you play, the better your chances.",
  },
  {
    number: "03",
    title: "Monthly draw",
    description:
      "Every month, 5 numbers are drawn. Match 3, 4, or all 5 to win a share of the prize pool. Jackpot rolls over if unclaimed.",
  },
  {
    number: "04",
    title: "Win & give",
    description:
      "Winners verify their scores and receive their prize. Every subscriber contributes to charity — win or lose.",
  },
];

export default function HowItWorks() {
  return (
    <section id="how-it-works" className="py-24 px-4 bg-slate-900">
      <div className="max-w-5xl mx-auto">
        <div className="text-center mb-16">
          <h2 className="text-4xl font-bold text-white mb-4">How it works</h2>
          <p className="text-slate-400 text-lg max-w-xl mx-auto">
            Four simple steps from signup to winning — and giving back.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {steps.map((step) => (
            <div
              key={step.number}
              className="bg-slate-800 border border-slate-700 rounded-2xl p-6 flex gap-5"
            >
              <div className="text-4xl font-bold text-emerald-500/30 leading-none shrink-0 w-12">
                {step.number}
              </div>
              <div>
                <h3 className="text-lg font-semibold text-white mb-2">
                  {step.title}
                </h3>
                <p className="text-slate-400 text-sm leading-relaxed">
                  {step.description}
                </p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
