import type { SceneName } from "./media";

export type Shot = { src: string; alt: string; caption: string; width: number; height: number };
export type Status = "Live" | "In development" | "Prototype" | "Open source";
export type Project = {
  slug: string;
  title: string;
  category: string;
  /** Year of the first public commit. */
  year: string;
  tagline: string;
  description: string;
  /** One result that can be checked in the repository, shown with the featured projects. */
  proof?: string;
  featured: boolean;
  status: Status;
  statusNote?: string;
  accent: "cyan" | "amber";
  /** The place its page opens in. */
  scene: SceneName;
  stack: string[];
  live?: string;
  repo: string;
  cover: Shot;
  problem: string;
  solution: string;
  features: { title: string; text: string }[];
  /** Layers of the system, from what people see to what stores the data. */
  architecture: { layer: string; parts: string[] }[];
  architectureNote: string;
  shots: Shot[];
  challenges: { title: string; text: string }[];
  limits: string[];
};

const shot = (slug: string, file: string, alt: string, caption: string, width = 2880, height = 1800): Shot => ({
  src: `/images/projects/${slug}/${file}.webp`, alt, caption, width, height,
});

export const projects: Project[] = [
  {
    slug: "weathergpt",
    title: "WeatherGPT",
    category: "Weather app with an AI assistant",
    year: "2026",
    tagline: "A weather app you can ask questions, and that shows where its numbers come from.",
    description:
      "Forecasts, maps, air quality and official warnings in one app. An assistant answers questions in eight languages and looks its numbers up with 27 tools.",
    proof: "The corrected temperature forecast is off by 1.77 °C on average, the original by 2.01 °C. Tested at 153 weather stations that were not used for training.",
    featured: true,
    status: "Live",
    accent: "cyan",
    scene: "weather",
    stack: ["React 19", "TypeScript", "Tailwind CSS", "MapLibre", "Node.js", "Express", "PostgreSQL", "Redis", "FastAPI", "LangGraph", "XGBoost"],
    live: "https://weathergpt-azure-mu.vercel.app/",
    repo: "https://github.com/purvajitpatil/weathergpt",
    cover: shot("weathergpt", "overview", "WeatherGPT dashboard with the current weather in Pune and the forecast for the next hours", "Overview: now and the hours ahead"),
    problem:
      "Weather is spread over apps, maps, warning feeds and charts that rarely say where a number came from or how old it is. Asking a chatbot is easier, but a language model can make a temperature up.",
    solution:
      "One place for forecasts, maps, air quality and official warnings, with an assistant that must look every number up. A sentence with a weather figure that no tool returned is removed, and the answer says so.",
    features: [
      { title: "Assistant with 27 weather tools", text: "Ask in eight languages, typed or spoken. Sources are listed under each answer." },
      { title: "Three models side by side", text: "ECMWF, GFS and ICON forecasts, with how far they disagree." },
      { title: "World map and globe", text: "Temperature, rain, clouds, wind and air quality, plus radar and NASA satellite pictures." },
      { title: "Air quality", text: "US AQI and six pollutants, clearly labelled as model estimates or measurements." },
      { title: "Agents that keep watch", text: "“Tell me if rain is likely in Pune tomorrow evening.” You approve the terms, it checks in the background." },
      { title: "Help with plans", text: "Weather along a trip at the time you pass, and field advice for eight crops." },
    ],
    architecture: [
      { layer: "Interface", parts: ["React 19", "MapLibre GL", "Service worker"] },
      { layer: "Application", parts: ["Node.js + Express", "Zod validation", "WebSocket"] },
      { layer: "Intelligence", parts: ["FastAPI + LangGraph assistant", "FastAPI + XGBoost models"] },
      { layer: "Storage", parts: ["PostgreSQL", "Redis cache"] },
      { layer: "Sources", parts: ["Open-Meteo", "MET Norway", "NDMA SACHET", "GDACS", "NASA GIBS"] },
    ],
    architectureNote:
      "Each outside service has its own adapter. If one fails, the app retries, rests it for a while and uses the next. If nothing is left, it says “Unavailable”.",
    shots: [
      shot("weathergpt", "map", "Dark map in WeatherGPT with the temperature at many points across India", "Weather map, here with temperature"),
      shot("weathergpt", "assistant", "WeatherGPT assistant answering a question about the air in Pune, with its sources below", "Assistant with its sources"),
      shot("weathergpt", "alerts", "List of official weather warnings in India with level, area, issuer and end time", "Official warnings, with issuer and area"),
      shot("weathergpt", "air-quality", "Air quality page for Pune with the index, six pollutants and a chart of the coming hours", "Air quality, labelled as a model estimate"),
      shot("weathergpt", "mobile-hindi", "WeatherGPT on a phone in Hindi", "Phone view in Hindi", 1170, 2532),
    ],
    challenges: [
      { title: "Numbers the model invents", text: "A prompt alone does not stop them. The fix was a check outside the model: every weather figure with a unit must match a tool result." },
      { title: "Saying what is missing", text: "A missing value is shown as missing, never as zero, and every answer carries a state: live, stale, partial, unavailable or demo." },
      { title: "Testing models fairly", text: "Weather stations close to each other measure nearly the same. So whole regions were set aside for the test, not single stations." },
    ],
    limits: [
      "Official warnings cover India only.",
      "It is not an official warning service.",
      "Measured air quality needs a free station key; without it, values come from a model.",
    ],
  },
  {
    slug: "tervi",
    title: "TERVI",
    category: "Backtesting and paper trading",
    year: "2026",
    tagline: "Test a trading strategy with virtual money before you believe in it.",
    description:
      "A learning and research tool for shares and indices: backtests, option prices, portfolio and risk analysis, and paper trading. An AI copilot explains the results but does not calculate them.",
    proof: "On 200 random price paths, where nothing can be earned, none of the six strategies shows a profit that stands out from chance. That is the test for hidden look-ahead.",
    featured: true,
    status: "In development",
    statusNote:
      "The engine works and is tested, on demo prices for equities and indices. Forex, commodities and crypto are planned, not built.",
    accent: "amber",
    scene: "finance",
    stack: ["Python", "FastAPI", "NumPy", "SciPy", "Node.js", "Express", "TypeScript", "React", "MongoDB", "Redis", "Docker"],
    repo: "https://github.com/purvajitpatil/TERVI-Ai_Basedtradingbot",
    cover: shot("tervi", "dashboard", "TERVI dashboard with three indices, a price chart and the paper portfolio, on demo data", "Market dashboard on demo data"),
    problem:
      "A backtest looks convincing even when it is wrong, for example when it trades on a price it could not have known yet. And a language model can explain numbers that nobody calculated.",
    solution:
      "A Python engine does all the calculation, and tests check it against random prices and a textbook. The AI copilot may only reword the result. Its decimals, percentages and large numbers are compared with the engine, and a reply that does not match is rejected.",
    features: [
      { title: "Backtests without look-ahead", text: "A signal from today's close is traded at tomorrow's open, with fees and slippage on both sides." },
      { title: "Option pricing", text: "Black-Scholes with Greeks and implied volatility, checked against a textbook example." },
      { title: "Portfolio and risk", text: "Markowitz optimisation, VaR and CVaR, and Monte Carlo simulation." },
      { title: "Guarded copilot", text: "It picks the right tool, writes the report, and never computes a figure itself." },
      { title: "Paper trading", text: "Virtual money, live quotes over sockets and an audit trail." },
      { title: "Runs without keys", text: "Labelled demo data and an in-memory store by default; MongoDB and Redis when configured." },
    ],
    architecture: [
      { layer: "Interface", parts: ["React + TypeScript", "Live quotes over Socket.IO"] },
      { layer: "Gateway", parts: ["Express API", "JWT", "Rate limits", "Audit trail"] },
      { layer: "Copilot", parts: ["Tool router", "Language model (optional)", "Number check"] },
      { layer: "Engine", parts: ["FastAPI", "NumPy / SciPy", "Backtests", "Options", "Risk"] },
      { layer: "Storage", parts: ["MongoDB", "Redis"] },
    ],
    architectureNote:
      "Three services with one rule between them: the language model never touches the maths.",
    shots: [
      shot("tervi", "backtest", "Backtest of a trading strategy with its results, equity curve and drawdown, on demo data", "Strategy backtest"),
      shot("tervi", "portfolio", "Portfolio optimiser with two portfolios, the efficient frontier and the allocation", "Portfolio optimisation"),
      shot("tervi", "copilot", "TERVI copilot pricing a call option, with the tool it used named below the answer", "Copilot, limited to engine results"),
    ],
    challenges: [
      { title: "Proving there is no look-ahead", text: "The engine is run on 200 random price paths where no strategy should earn anything. Before costs, every strategy’s 95% interval includes zero, as it should." },
      { title: "Trusting the options code", text: "For the textbook case the engine prices the call at 4.7594 against 4.76 in print, and Monte Carlo converges to the same value." },
      { title: "Letting AI talk, not calculate", text: "The copilot's reply is checked against the calculated output. Values of 10 or less are not covered by the check yet, which is the next gap to close." },
    ],
    limits: [
      "Educational research only. Not investment advice, and all trading is simulated.",
      "Prices are built-in demo data unless a market data key is set.",
      "There is no public deployment yet.",
    ],
  },
  {
    slug: "ue-trust",
    title: "UE-Trust",
    category: "5G security / Machine learning",
    year: "2026",
    tagline: "A trust score for every device on a 5G network.",
    description:
      "It watches how devices behave towards the core of a 5G network, gives each subscriber a score from 0 to 100, recognises five attacks, and shows the reasons for a score.",
    proof: "Macro F1 of 0.95 against 0.76 for hand-written rules, on simulated devices only. It has not seen a real network yet.",
    featured: true,
    status: "Open source",
    statusNote: "Trained and tested on synthetic signalling data. It has not run against a live 5G core.",
    accent: "cyan",
    scene: "trust",
    stack: ["Python", "scikit-learn", "XGBoost", "SHAP", "FastAPI", "Go", "Gin", "C++17", "Prometheus", "Streamlit"],
    repo: "https://github.com/purvajitpatil/UE-Trust",
    cover: shot("ue-trust", "overview", "5G Trust Monitor with five of 15 devices marked as malicious in a 3D view of the network", "5G Trust Monitor"),
    problem:
      "A 5G network authenticates a device once and then mostly believes it. A cloned SIM or a flood of registrations looks like normal signalling unless somebody watches the behaviour.",
    solution:
      "An analytics function that listens to core events, turns them into features, and scores them. XGBoost recognises the known attacks, an Isolation Forest catches unknown behaviour, and the higher risk decides. Each score comes with the reasons behind it and a recommended action.",
    features: [
      { title: "Five known attacks", text: "Registration floods, brute-force authentication, impossible travel, ping-pong handovers and SIM spoofing." },
      { title: "Unknown behaviour too", text: "An Isolation Forest flags signalling that fits no known pattern." },
      { title: "Explained scores", text: "SHAP values show which behaviour pulled a subscriber's trust down." },
      { title: "Clear actions", text: "Trusted, Uncertain or Malicious, with no action, re-authentication or denial recommended." },
    ],
    architecture: [
      { layer: "5G core", parts: ["AMF and SMF events (free5GC)", "Telemetry CSV", "Core logs"] },
      { layer: "Analytics", parts: ["NWDAF in Go (Gin)", "Python collector"] },
      { layer: "Scoring", parts: ["XGBoost", "Random Forest (alternative)", "Isolation Forest", "SHAP"] },
      { layer: "Monitoring", parts: ["Streamlit dashboard", "C++ exporter", "Prometheus"] },
      { layer: "Storage", parts: ["MongoDB (optional)", "TimescaleDB (optional)"] },
    ],
    architectureNote: "The analytics function recommends actions. It does not carry them out.",
    shots: [
      shot("ue-trust", "scenarios", "Table of attack scenarios and how well the model recognises each", "Attack scenarios, and how well each is recognised"),
      shot("ue-trust", "inspector", "Inspector page with the trust of one subscriber over time and the reasons for the score", "Why one subscriber lost trust"),
    ],
    challenges: [
      { title: "Beating simple rules", text: "On synthetic data XGBoost reaches a macro F1 of 0.95, against 0.76 for hand-written rules and 0.87 for logistic regression." },
      { title: "Two attacks that look alike", text: "Without handover reports, ping-pong looks like cloning and recall drops from 0.94 to 0.57. The trust level still fell to Malicious in all three such test attacks." },
      { title: "Privacy in the metrics", text: "The Go analytics service keeps subscriber identifiers out of its Prometheus labels. The separate C++ lab exporter still uses them, which has to change before real use." },
    ],
    limits: ["All results are on synthetic data.", "Only control-plane events are scored.", "Automatic mitigation is future work."],
  },
  {
    slug: "smart-resort-360",
    title: "Smart Resort 360",
    category: "Hospitality platform",
    year: "2026",
    tagline: "Guests ask for something in the app, and it reaches the right person in time.",
    description:
      "A guest app and a staff dashboard on one backend. Guests ask for things in chat; the system picks the department, the priority and the deadline, and escalates what is late.",
    proof: "117 backend tests. In one of them, the same request is completed eight times at once, and only one try counts.",
    featured: true,
    status: "Open source",
    statusNote: "Built for a Smart India Hackathon problem statement on hospitality and guest experience.",
    accent: "amber",
    scene: "resort",
    stack: ["Python", "FastAPI", "SQLAlchemy", "React 19", "TypeScript", "Tailwind CSS", "Docker"],
    repo: "https://github.com/purvajitpatil/smart-resort-360",
    cover: shot("smart-resort-360", "staff-dashboard", "Smart Resort 360 staff dashboard with what needs attention, occupancy and open requests", "Staff dashboard"),
    problem:
      "A guest asks for something at reception, and it travels by phone and paper. Nobody sees that it is late until the guest complains, and next year nobody remembers the preference.",
    solution:
      "Every request gets an owner, a priority and a deadline the moment it is sent. If the deadline passes, it climbs from department to supervisor to duty manager on its own.",
    features: [
      { title: "Routing by type and hour", text: "At night everything goes to the duty desk. A complaint that stops a guest sleeping gets 15 minutes." },
      { title: "Escalation ladder", text: "Late requests move up step by step, and faster at night." },
      { title: "Guest memory", text: "Preferences are learned from repeated requests. Guests can see, correct and delete them." },
      { title: "Explained recommendations", text: "Places are ranked on six weighted factors, and the reasons are stored with the result." },
    ],
    architecture: [
      { layer: "Apps", parts: ["Guest app (React)", "Staff dashboard (React)"] },
      { layer: "API", parts: ["FastAPI", "JWT", "63 endpoints"] },
      { layer: "Services", parts: ["Concierge", "Routing and escalation", "Guest memory", "Trip planner"] },
      { layer: "Storage", parts: ["SQLite or PostgreSQL"] },
    ],
    architectureNote:
      "The concierge works on rules by default. With a language model key it phrases replies better, from the same results.",
    shots: [
      shot("smart-resort-360", "staff-requests", "Request board with priority, status and the time left for each request", "Request board"),
      shot("smart-resort-360", "staff-escalations", "Escalations page with overdue requests and an explanation of how a complaint is routed", "Escalations, with the routing explained"),
      shot("smart-resort-360", "guest-assistant", "Guest app assistant turning two chat messages into requests for housekeeping and maintenance", "Guest assistant", 1080, 2160),
      shot("smart-resort-360", "guest-preferences", "Guest app page listing learned preferences with confidence", "Learned preferences", 1080, 2160),
    ],
    challenges: [
      { title: "Two people, one request", text: "Two staff members cannot complete the same request twice, and simultaneous requests all get their own number. Tests start up to ten at the same moment." },
      { title: "Remembering, with consent", text: "A learned preference carries a confidence that grows with each repeat, and the guest can delete it." },
    ],
    limits: ["Shows one fictional hotel with sample data.", "Payments and WhatsApp are not connected."],
  },
  {
    slug: "document-copilot",
    title: "Document Copilot",
    category: "AI / Document search",
    year: "2026",
    tagline: "Questions about company filings, answered with the passage behind every claim.",
    description:
      "Answers questions about SEC filings in plain English and cites the passage behind every claim. If a citation does not hold up, the answer is not shown.",
    featured: false,
    status: "Open source",
    statusNote: "Written for a fictional client, a research firm with about 40 analysts.",
    accent: "amber",
    scene: "records",
    stack: ["Python", "FastAPI", "Pydantic AI", "PostgreSQL", "pgvector", "SQLAlchemy", "React", "TypeScript", "Docker"],
    repo: "https://github.com/purvajitpatil/document-copilot",
    cover: shot("document-copilot", "answer", "Document Copilot chat: an answer about Apple's net sales with three numbered citations, and below it a question that the filings cannot answer", "An answer with its citations, and a question the filings cannot answer"),
    problem: "In the project's brief, analysts lose half of every week to opening filings, looking for the right section and copying passages. A chatbot is quicker, but it can state a figure that is in none of them.",
    solution: "An agent searches the filings and writes a cited answer. A separate check then reads every cited claim next to its passage. Only an answer that passes is shown.",
    features: [
      { title: "Two searches, one ranking", text: "Semantic search with pgvector and PostgreSQL full-text search run side by side. Reciprocal rank fusion merges the results." },
      { title: "The passage behind a claim", text: "Pressing a citation opens the text it came from, with its neighbours and the table in plain rows." },
      { title: "Follow-up reading", text: "The agent can open a passage and the ones around it before it answers." },
      { title: "Status while it works", text: "The page shows each step, up to “Verifying citations…”." },
      { title: "Works in part", text: "If the embedding service is down, the full-text results still come back." },
      { title: "Tests without outside services", text: "119 backend tests pass without any of them. CI fails when the tests cover less than 85% of the app package." },
    ],
    architecture: [
      { layer: "Interface", parts: ["React", "Vercel AI SDK"] },
      { layer: "API", parts: ["FastAPI", "Supabase sign-in", "Rate limits"] },
      { layer: "Agent", parts: ["Pydantic AI", "Search and read tools", "Typed answers"] },
      { layer: "Check", parts: ["Citation rules", "Claim against passage"] },
      { layer: "Storage", parts: ["PostgreSQL", "pgvector", "Full-text search"] },
    ],
    architectureNote: "If the check fails, the agent gets one more attempt. After that the reader is told that the answer could not be verified.",
    shots: [
      shot("document-copilot", "source", "Panel with the source of a citation: a table of net sales and the passage from Apple's annual report", "The source of a citation"),
      shot("document-copilot", "start", "Start page of Document Copilot with four example questions about Apple, Amazon, NVIDIA and Microsoft", "Example questions"),
    ],
    challenges: [
      { title: "No answer is an answer", text: "The check fails closed. Partial or unclear support counts as no support, and the quoted words must stand in a passage that was really retrieved for this question." },
      { title: "Tables made for paper", text: "In a filing, one amount can be spread over several table cells. A parser joins them again, so that a figure keeps its row, year and unit." },
    ],
    limits: [
      "No public demo, because it needs its own database and model keys. The pictures show the real interface with a sample conversation.",
      "The sample collection holds the annual reports of five companies, 2021 to 2025.",
    ],
  },
  {
    slug: "velora-ai",
    title: "Velora AI",
    category: "Document automation",
    year: "2026",
    tagline: "Sorts invoices, tickets, complaints and leads, and suggests the next step.",
    description:
      "Reads invoices, tickets, complaints and leads, then returns the type, key fields, priority, a summary and a suggested next step.",
    featured: false,
    status: "Open source",
    accent: "cyan",
    scene: "cockpit",
    stack: ["Python", "FastAPI", "LangGraph", "PostgreSQL", "Next.js", "TypeScript"],
    repo: "https://github.com/purvajitpatil/Velora-AI",
    cover: shot("velora-ai", "result", "Velora AI result page with document type, fields, priority and summary", "Result of one document", 1320, 860),
    problem: "Teams sort incoming business documents by hand: read, label, prioritise, pass on.",
    solution: "A five-step workflow does the first reading and leaves the decision to a person, with every action in an audit log.",
    features: [
      { title: "Five separate steps", text: "Extract, classify, summarise, prioritise, suggest. If one fails, the document still finishes with safe defaults." },
      { title: "Shared workspaces", text: "Members and roles, so people only see their own team's documents." },
      { title: "Audit log", text: "Processing and other actions are recorded, with reports by date range." },
    ],
    architecture: [
      { layer: "Interface", parts: ["Next.js dashboard"] },
      { layer: "API", parts: ["FastAPI", "JWT + bcrypt", "Rate limits"] },
      { layer: "Workflow", parts: ["Extract", "Classify", "Summarise", "Prioritise", "Suggest"] },
      { layer: "Storage", parts: ["PostgreSQL", "Audit log"] },
    ],
    architectureNote: "Processing runs in the background after the upload returns.",
    shots: [
      shot("velora-ai", "documents", "List of uploaded documents with type and priority", "Documents", 1320, 860),
      shot("velora-ai", "audit-log", "Audit log of processing and user actions", "Audit log", 1320, 860),
    ],
    challenges: [
      { title: "Documents that give orders", text: "A file can contain “ignore your instructions”. The model therefore has no tools, and its answers must come from a fixed list or are replaced." },
      { title: "Closed doors", text: "Tests try the workspace endpoints as an outsider." },
    ],
    limits: ["Extraction quality has not been measured on a labelled set.", "Images can be uploaded, but their text is not read yet."],
  },
  {
    slug: "rideup",
    title: "RideUp",
    category: "Real-time application",
    year: "2026",
    tagline: "Ride booking with live tracking, where only one driver can take a ride.",
    description: "Ride booking with live driver tracking for riders and drivers, on the MERN stack.",
    featured: false,
    status: "Open source",
    accent: "amber",
    scene: "ride",
    stack: ["React 19", "Node.js", "Express 5", "MongoDB", "Socket.IO", "Leaflet", "JWT"],
    repo: "https://github.com/purvajitpatil/rideup",
    cover: shot("rideup", "driver-on-the-way", "RideUp rider view with the driver approaching on a map", "The driver is on the way", 1360, 820),
    problem: "In a ride app, many people act on the same thing at the same second. The hard part is when several drivers accept the same ride.",
    solution: "Accepting a ride is one atomic database update, so only the first driver can win. Everything else follows over authenticated sockets.",
    features: [
      { title: "Live position", text: "The driver's position goes only to the rider of the active trip." },
      { title: "PIN to start", text: "The rider holds a 6-digit PIN. The server never sends it to the driver, and guessing stops after five tries." },
      { title: "Survives a lost connection", text: "A driver who drops out gets the trip back." },
      { title: "No paid map keys", text: "OpenStreetMap, Nominatim and OSRM, with a straight line if routing is down." },
    ],
    architecture: [
      { layer: "Interface", parts: ["React 19", "Leaflet"] },
      { layer: "Server", parts: ["Express 5", "Socket.IO", "JWT"] },
      { layer: "Storage", parts: ["MongoDB"] },
      { layer: "Maps", parts: ["OpenStreetMap", "Nominatim", "OSRM"] },
    ],
    architectureNote: "Drivers within 20 km and with the right vehicle are notified.",
    shots: [
      shot("rideup", "choose-ride", "Choosing between auto, car and moto with fares", "Choosing a ride", 1360, 820),
      shot("rideup", "driver-request", "Driver view receiving a ride request", "The driver receives the request", 1360, 820),
      shot("rideup", "trip", "Trip under way on the map", "Trip under way", 1360, 820),
    ],
    challenges: [
      { title: "The race", text: "A test lets ten drivers accept at the same moment and checks that exactly one gets the ride." },
      { title: "One process", text: "Sockets live in a single server process. Scaling out would need a shared adapter such as Redis." },
    ],
    limits: ["No payments; the fare is only shown.", "The public map servers are for light use."],
  },
  {
    slug: "pier-studio",
    title: "Pier Studio",
    category: "Engineering software",
    year: "2026",
    tagline: "Checks bridge piers against the design code and names the clause.",
    description: "A parametric workspace for bridge piers and pile foundations with traceable design-code checks.",
    featured: false,
    status: "In development",
    statusNote: "Three of ten planned phases are complete.",
    accent: "cyan",
    scene: "corridor",
    stack: ["Python", "Django", "PostgreSQL", "React", "TypeScript", "Docker"],
    repo: "https://github.com/purvajitpatil/pier-studio",
    cover: shot("pier-studio", "workspace", "Pier Studio workspace with a project tree, parameters and check results", "Workspace", 1440, 855),
    problem: "Structural design software often returns pass or fail without saying which clause decided it.",
    solution: "A calculation engine written separately from the interface, in which each check names its code clause, mainly from IS 456:2000. A clause that is not verified yet is marked for review instead of pass or fail.",
    features: [
      { title: "Traceable checks", text: "Results refer to published clauses and are covered by worked-example tests." },
      { title: "Version history", text: "Each calculation is saved as a design version." },
      { title: "Private by design", text: "Someone else's project returns “not found”, so its existence is not leaked." },
    ],
    architecture: [
      { layer: "Interface", parts: ["React workspace", "Parameter panel"] },
      { layer: "API", parts: ["Django", "JWT", "OpenAPI docs"] },
      { layer: "Engine", parts: ["Pure Python", "IS 456:2000 checks"] },
      { layer: "Storage", parts: ["PostgreSQL"] },
    ],
    architectureNote: "The engine knows nothing about the web, so it can be tested alone.",
    shots: [],
    challenges: [
      { title: "Building in phases", text: "Each phase lands with its tests passing before the next begins. The 3D view, reports and exports are still planned." },
    ],
    limits: ["Educational. Not a substitute for a licensed engineer.", "Pier moment capacity is not calculated yet.", "The 3D model view is not built yet."],
  },
  {
    slug: "tdc-matchmaker",
    title: "TDC Matchmaker",
    category: "AI dashboard",
    year: "2026",
    tagline: "A dashboard for a matchmaker, with a score that shows its points.",
    description: "Helps a matchmaker browse clients, find compatible matches and write the introduction.",
    featured: false,
    status: "Live",
    statusNote: "A prototype that runs in the browser on made-up profiles.",
    accent: "amber",
    scene: "gate",
    stack: ["React 18", "Vite", "Tailwind CSS", "React Router", "Gemini API"],
    live: "https://tdc-matchmaker-dashboard-wine.vercel.app",
    repo: "https://github.com/purvajitpatil/tdc-matchmaker-dashboard",
    cover: shot("tdc-matchmaker", "matches", "Match cards with a score out of 100 and points per group", "Matches with their scores"),
    problem: "Compatibility scores are usually a single number that nobody can question.",
    solution: "Each match gets up to 100 points in five groups, and the card shows the points per group.",
    features: [
      { title: "Transparent scoring", text: "Core, values, lifestyle, culture and profession, in one readable file of rules." },
      { title: "AI on request", text: "Gemini explains a match and drafts an introduction. Without a key, prepared texts are used." },
      { title: "Client directory", text: "Search, filters, detailed profiles and notes." },
    ],
    architecture: [
      { layer: "Interface", parts: ["React 18", "React Router"] },
      { layer: "Logic", parts: ["Scoring rules", "Gemini calls"] },
      { layer: "Storage", parts: ["localStorage"] },
    ],
    architectureNote: "It has no server. Everything happens in the browser.",
    shots: [shot("tdc-matchmaker", "clients", "Client directory with search and filters", "Client directory")],
    challenges: [
      { title: "Following the brief, visibly", text: "The core rules follow the preferences in the project brief. Keeping them in one file makes them easy to question and change." },
    ],
    limits: ["The login is checked in the browser and protects nothing.", "“Send match” does not send a real email."],
  },
  {
    slug: "proresumebuilder",
    title: "ProResumeBuilder",
    category: "Productivity",
    year: "2025",
    tagline: "A resume editor with ten templates and a live preview.",
    description: "Guided forms, instant preview, AI feedback and a PDF at the end.",
    featured: false,
    status: "Live",
    accent: "cyan",
    scene: "resume",
    stack: ["React 18", "TypeScript", "Vite", "Tailwind CSS", "shadcn/ui", "Gemini API"],
    live: "https://bramhastra-resume-builder.vercel.app",
    repo: "https://github.com/purvajitpatil/bramhastra-resume-builder",
    cover: shot("proresumebuilder", "editor", "Resume editor with a form on the left and a live preview on the right", "Editor with live preview"),
    problem: "Writing a resume means fighting a layout before the content is right.",
    solution: "The form holds the content and ten templates hold the design, so either can change without the other.",
    features: [
      { title: "Ten templates", text: "From academic to startup, switched instantly." },
      { title: "AI review", text: "An estimated score by section, with suggestions." },
      { title: "PDF download", text: "A4, made in the browser." },
    ],
    architecture: [
      { layer: "Interface", parts: ["Guided forms", "Live preview"] },
      { layer: "Logic", parts: ["Ten templates", "Gemini review", "PDF export"] },
    ],
    architectureNote: "The first version was generated with Lovable and then extended.",
    shots: [
      shot("proresumebuilder", "templates", "The same resume content shown in a template that looks like a terminal", "The same content in another template"),
      shot("proresumebuilder", "skills", "Skills form in the resume builder, next to a template with a blue sidebar", "Skills"),
    ],
    challenges: [
      { title: "An honest score", text: "The ATS score is a language model's estimate, not the result of a real applicant tracking system, and the project says so." },
    ],
    limits: ["The PDF is made from an image of the page, so its text cannot be selected."],
  },
];

export const featured = projects.filter((p) => p.featured);
export const others = projects.filter((p) => !p.featured);
export const getProject = (slug: string) => projects.find((p) => p.slug === slug);

/* Repositories without screenshots, linked directly. */
export const moreRepositories = [
  { title: "Hospital Management", note: "Spring Boot, MySQL and React", href: "https://github.com/purvajitpatil/HospitalMangment" },
  { title: "Library Management", note: "Express, Prisma and React", href: "https://github.com/purvajitpatil/Library-Management-System" },
] as const;
