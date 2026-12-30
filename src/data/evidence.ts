/**
 * What stands behind the claims of the four main projects. Every number and every line of code is taken from the
 * repository at the commit below, and the tests were run on a fresh copy of it. Change nothing here without looking there.
 */
export type Link = { label: string; href: string };
export type Evidence = {
  /** One request on its way through the system. */
  flow: { title: string; steps: string[] };
  results: {
    title: string;
    method: string[];
    table: { caption: string; head: string[]; rows: string[][] };
    /** What the numbers do not show. */
    caveat: string;
    sources: Link[];
  };
  code: { title: string; text: string; lines: string; file: Link; more: Link[] };
  tests: { count: string; text: string }[];
  testsNote: string;
  tradeoffs: { title: string; text: string }[];
};

export const testedOn = "30 December 2026";

const at = (repo: string, commit: string) => (path: string) => `https://github.com/purvajitpatil/${repo}/blob/${commit}/${path}`;
const weather = at("weathergpt", "1e385023cd711130ae5d4319149877d3fc502f32");
const tervi = at("TERVI-Ai_Basedtradingbot", "3aba1da98cbbf36501242edeca1af26642c62b61");
const trust = at("UE-Trust", "5b19fe96c52b71460b89e75f77ce8734a3436f01");
const resort = at("smart-resort-360", "9be221ca832cef4bae42e3dc616609cbafa0e10a");

export const evidence: Record<string, Evidence> = {
  weathergpt: {
    flow: {
      title: "What happens to a question",
      steps: [
        "Rules work out the place, the dates and the topic. If a name fits several places, the app asks which one.",
        "The tools for that topic look up the data. The language model may ask for more, at most three rounds and eight calls.",
        "The model writes the answer sentence by sentence.",
        "The server holds each sentence until its numbers are found in the tool results. If one is missing there, the sentence is removed.",
        "The reader gets the checked sentences with their sources, and a note if something was removed.",
      ],
    },
    results: {
      title: "Where the 1.77\u00a0°C comes from",
      method: [
        "A model corrects the temperature of the American GFS forecast, 6 to 60 hours ahead. The truth is what weather stations measured. Both come from the public archives of NOAA.",
        "It was trained on 510 stations, from January 2023 to December 2024.",
        "It was tested on 153 other stations, from January to August 2025, with 74,430 forecasts. Stations were set aside in whole blocks of 5 degrees, so that a neighbour cannot give the answer away.",
        "The score is the mean absolute error: how many degrees a forecast is off on average.",
      ],
      table: {
        caption: "Mean absolute error at stations the model never saw",
        head: ["Forecast", "2025", "2022"],
        rows: [["Corrected by the model", "1.77 °C", "1.69 °C"], ["GFS, moved to the height of the station", "2.01 °C", "1.90 °C"]],
      },
      caveat:
        "The 2025 data was looked at several times while the method was developed, so 1.77 °C may be a little too good. 2022 was kept aside and used for no decision. The model for heavy rain is much weaker: five of six alarms are false.",
      sources: [
        { label: "Evaluation", href: weather("docs/ML_MODEL_EVALUATION.md") },
        { label: "Data and split", href: weather("docs/ML_DATA_PIPELINE.md") },
        { label: "Model card", href: weather("ml/registry/temperature/2026.12.1/card.json") },
      ],
    },
    code: {
      title: "The check that removes invented numbers",
      text: "It runs on the server, outside the language model. A sentence that fails is dropped, and the reason is kept.",
      lines: `const bad = ungroundedNumbers(sentence, this.evidence(), this.query);
if (bad.length > 0) return this.drop(
  "ungrounded_number",
  \`A sentence with \${bad.join(", ")} was removed: \` +
  \`the number is not in the retrieved data.\`,
);
if (SAFETY_CLAIM.test(sentence)) return this.drop(
  "fabricated_certainty", "A sentence that promised safety was removed.",
);`,
      file: { label: "src/server/agent/answerGate.ts", href: weather("src/server/agent/answerGate.ts#L45-L57") },
      more: [
        { label: "Test: training and test places are apart", href: weather("ml/test_ml.py#L69-L81") },
        { label: "Choosing the stations to set aside", href: weather("ml/train40.py#L60-L65") },
      ],
    },
    tests: [
      { count: "228", text: "for the app and its server" },
      { count: "32", text: "for the trained models" },
      { count: "29", text: "for the AI service" },
    ],
    testsNote: "Another 11 were skipped, because they need a database. The CI workflow starts PostgreSQL and Redis for them and also runs browser tests.",
    tradeoffs: [
      { title: "A gap instead of a guess", text: "Removing a sentence can leave a hole in an answer. That was preferred to showing a number nobody can trace." },
      { title: "The simple method won", text: "For unusual temperatures, a yearly curve found 77 to 83% of shifts of 10 °C. An isolation forest found 6 to 12% and was rejected." },
      { title: "Free hosting has a price", text: "Watches are checked about twice an hour and can be late, so the app says not to rely on them for safety." },
    ],
  },

  tervi: {
    flow: {
      title: "What happens to a question",
      steps: [
        "The message is checked for attempts to override the instructions. If one is found, no tool runs.",
        "A router picks the tool that fits, such as a backtest or an option price.",
        "The Python engine calculates the result.",
        "If a language model is connected, it may only reword the finished report.",
        "The numbers in its text are compared with the report. If one was invented, the reader gets the original report instead.",
      ],
    },
    results: {
      title: "Does the engine use prices it could not know?",
      method: [
        "Each strategy runs on 200 random price paths of 750 days. Every move is as likely up as down, so before costs nothing can be earned.",
        "An average clearly above zero would mean that the engine uses future prices. For all six strategies the 95% interval includes zero.",
        "With costs of 0.07% for each side of a trade, the averages fall, as they should.",
        "Option prices were compared with a textbook example: 4.7594 for the call, 4.76 in the book.",
      ],
      table: {
        caption: "Average return on random prices, with a 95% interval",
        head: ["Strategy", "No costs", "With costs"],
        rows: [
          ["SMA crossover", "+2.3% ± 4.6", "+1.2% ± 4.6"], ["EMA crossover", "+2.9% ± 4.4", "+1.1% ± 4.3"], ["Momentum", "+2.0% ± 4.1", "−3.0% ± 3.9"],
          ["MACD", "−0.7% ± 4.0", "−4.6% ± 3.8"], ["Bollinger mean reversion", "−1.2% ± 2.7", "−3.0% ± 2.6"], ["RSI", "−2.0% ± 3.3", "−2.3% ± 3.3"],
        ],
      },
      caveat: "This shows that the arithmetic is fair. It does not show that a strategy makes money on a real market, and the app's own demo prices are generated too.",
      sources: [
        { label: "Validation, with all tables", href: tervi("docs/validation.md") },
        { label: "Script that makes it", href: tervi("quant-engine/validate.py") },
      ],
    },
    code: {
      title: "A test that changes the future",
      text: "Prices after day 150 are tripled. If the results of the first 150 days moved, a strategy would have seen them coming.",
      lines: `def test_the_future_does_not_change_the_past(strategy):
    df = random_walk(1)
    changed = df.copy()
    changed.iloc[150:] *= 3
    risk_exits = {"stop_loss": 0.03, "take_profit": 0.03}
    a = backtest.run_backtest(df, strategy, **risk_exits)["equity_curve"]["equity"][:150]
    b = backtest.run_backtest(changed, strategy, **risk_exits)["equity_curve"]["equity"][:150]
    assert a == b`,
      file: { label: "quant-engine/tests/test_correctness.py", href: tervi("quant-engine/tests/test_correctness.py#L33-L41") },
      more: [
        { label: "Trading one day after the signal", href: tervi("quant-engine/app/core/backtest.py#L61-L62") },
        { label: "Checking the numbers of the language model", href: tervi("backend/src/ai/guard.ts#L116-L160") },
      ],
    },
    tests: [
      { count: "48", text: "for the engine" },
      { count: "19", text: "for the backend" },
    ],
    testsNote: "One more was skipped, because it needs MongoDB. The validation above gave the same tables again. The CI workflow repeats that comparison on every push to main.",
    tradeoffs: [
      { title: "The model may only reword", text: "Its replies are less free, but a figure that was never calculated is caught. Values of 10 or less are not covered yet." },
      { title: "Exits only at the close", text: "Stop-loss and take-profit use the closing price. That is simple to check, but it misses what happens within the day." },
      { title: "Slippage is a fixed share", text: "It does not grow with the size of an order or in volatile markets, so large trades look cheaper than they would be." },
    ],
  },

  "ue-trust": {
    flow: {
      title: "How a score is made",
      steps: [
        "The 5G core, a telemetry file or a log reports what a device does: registrations, cell changes, authentications.",
        "Every five seconds, the events of the last minutes become features, such as the speed a device would need between two cells.",
        "XGBoost compares them with five known attacks. An Isolation Forest looks for behaviour that fits nothing. The higher risk counts.",
        "Trust falls quickly and recovers slowly, so an attacker cannot win it back with a few quiet seconds.",
        "Below 70 the system recommends a new authentication, below 40 a denial. It does not carry them out.",
      ],
    },
    results: {
      title: "Where the 0.95 comes from",
      method: [
        "All data is synthetic: about 500 simulated devices for 30 minutes, on two separately generated fleets.",
        "In the first fleet, 283 devices were used for training, 94 for choosing the model and 94 for the test. A device is never in two groups.",
        "The test devices were used once, after the model had been chosen.",
        "Macro F1 counts every attack equally, however rare it is. 1 is perfect.",
      ],
      table: {
        caption: "Macro F1 on test devices, with a 95% interval",
        head: ["Model", "First fleet", "Second fleet"],
        rows: [
          ["XGBoost, in use", "0.95 (0.91 to 0.97)", "0.96 (0.94 to 0.97)"], ["Random Forest", "0.93 (0.89 to 0.96)", "0.95 (0.92 to 0.96)"],
          ["Logistic regression", "0.87 (0.81 to 0.90)", "0.91 (0.88 to 0.94)"], ["Hand-written rules", "0.76 (0.69 to 0.81)", "0.78 (0.71 to 0.83)"],
        ],
      },
      caveat:
        "The attacks in the test follow the same rules as those in the training data. So the numbers compare models, but do not predict how well this works on a real network. About one needless re-authentication per device and hour is also far too many for one.",
      sources: [
        { label: "Evaluation, with confusion matrices", href: trust("docs/evaluation.md") },
        { label: "Script that makes it", href: trust("scripts/evaluate.py") },
      ],
    },
    code: {
      title: "Trust that is lost faster than it returns",
      text: "Each step closes 30% of the gap when the risk rises, and only 3% when it falls.",
      lines: `FALL = 0.30     # share of the gap closed per window when risk rises
RISE = 0.03     # and when it falls

def update(previous: float | None, risk: float) -> float:
    previous = INITIAL if previous is None else previous
    target = 100.0 * (1.0 - min(max(risk, 0.0), 1.0))
    rate = FALL if target < previous else RISE
    return previous + rate * (target - previous)`,
      file: { label: "uetrust/trust.py", href: trust("uetrust/trust.py#L8-L25") },
      more: [
        { label: "Splitting by device", href: trust("uetrust/train.py#L29-L42") },
        { label: "Features from the events", href: trust("uetrust/features.py#L38") },
      ],
    },
    tests: [{ count: "35", text: "for the Python part, and the Go tests of the analytics service" }],
    testsNote: "The whole evaluation was run again as well and gave exactly the published numbers.",
    tradeoffs: [
      { title: "XGBoost or Random Forest", text: "Their intervals overlap, so the difference is too small to call. Both are in the project and can be switched." },
      { title: "Strict or quiet", text: "A limit of 60 instead of 70 would still have caught all 110 known attacks and saved about a quarter of the false alarms. Real data has to decide." },
      { title: "Advice, not action", text: "The service only recommends. With this many false alarms, automatic denial would lock out honest users." },
    ],
  },

  "smart-resort-360": {
    flow: {
      title: "A noisy room at two in the morning",
      steps: [
        "The guest reports the noise in the app, and it becomes a request.",
        "Between 23:00 and 06:00 hotel time, every request goes to the duty manager instead of a department.",
        "A complaint that keeps a guest awake gets a deadline of 15 minutes.",
        "If nobody takes it, the night supervisor is told after 10 minutes and the general manager after 20.",
        "Every change of status is stored, and staff can see why the request went where it did.",
      ],
    },
    results: {
      title: "How sure is a learned preference?",
      method: [
        "The app learns what a guest likes from repeated requests, for example extra pillows.",
        "The confidence is 1 − 0.55ⁿ, where n is the number of matching requests. It never goes above 0.95.",
        "One request can be chance, so staff see it as a suggestion. From two requests on, it becomes a step in preparing the room.",
        "Guests can see, correct and delete what was learned.",
      ],
      table: {
        caption: "Confidence after a number of matching requests",
        head: ["Requests", "Confidence", "Staff see"],
        rows: [["1", "0.45", "A suggestion"], ["2", "0.70", "A preparation step"], ["3", "0.83", "A preparation step"], ["4", "0.91", "A preparation step"], ["5 or more", "0.95", "A preparation step"]],
      },
      caveat: "The value 0.55 was chosen by hand because it behaves sensibly. It was not fitted to data of real guests.",
      sources: [
        { label: "Explanation in the README", href: resort("README.md#how-sure-is-a-learned-preference") },
        { label: "The calculation", href: resort("backend/app/services/memory_service.py#L117-L130") },
      ],
    },
    code: {
      title: "Two people press “complete” at once",
      text: "The update only succeeds if the request is still as it was read. In a test, the same request is completed eight times at the same moment: one try succeeds, seven are refused, and the towels are taken from stock once.",
      lines: `done = db.execute(
    update(ServiceRequest)
    .where(
        ServiceRequest.id == req.id,
        ServiceRequest.status == req.status,
        ServiceRequest.assigned_staff_id.is_not_distinct_from(req.assigned_staff_id),
    )
    .values(**values)
    .execution_options(synchronize_session=False)
)
if done.rowcount == 0:
    db.rollback()
    raise ApiError(
        409, "CHANGED_MEANWHILE",
        "Someone else has just updated this request. Reload and try again.",
    )`,
      file: { label: "backend/app/services/requests_service.py", href: resort("backend/app/services/requests_service.py#L318-L332") },
      more: [
        { label: "The test with eight tries at once", href: resort("backend/tests/test_concurrency.py#L71-L87") },
        { label: "Routing and escalation", href: resort("backend/app/services/escalation_service.py#L44-L67") },
      ],
    },
    tests: [{ count: "117", text: "for the backend, with 82% of its lines covered" }],
    testsNote: "They ran on SQLite. The CI workflow runs them on PostgreSQL too. The two web apps have no tests of their own; CI only checks their types and builds them.",
    tradeoffs: [
      { title: "Rules before a language model", text: "The assistant works without a key and does the same thing every time. It understands fewer ways of saying something." },
      { title: "SQLite for a quick start", text: "The demo needs no database server. But SQLite cannot lock single rows, so a count can be lost there when many requests arrive at once." },
      { title: "“Predictive” means rules here", text: "Maintenance, pricing and rota planning follow rules that can be read. No model was trained for them." },
    ],
  },
};
