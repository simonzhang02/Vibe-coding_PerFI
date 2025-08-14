import React, { useMemo, useState } from "react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import { Select, SelectTrigger, SelectContent, SelectItem, SelectValue } from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { PieChart, Pie, Cell, Tooltip as ReTooltip, BarChart, Bar, XAxis, YAxis, CartesianGrid, Legend, ResponsiveContainer } from "recharts";
import { Check, Info, ArrowRight, TrendingUp, Wallet, AlertTriangle, Flag, BookOpen, Settings2, PlayCircle } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";

/**
 * PerFi — Hackathon MVP
 * One-file React app: Intake flow → Personalized Dashboard (Spend & Invest)
 * - Typeform-style intake (one screen at a time)
 * - Simple spend visualizations and red/green flags
 * - Goal-based recommendations with education focus
 * - Demo mode with sample data; supports quick user overrides
 */

const palette = ["#6EE7B7", "#93C5FD", "#FDE68A", "#FCA5A5", "#C4B5FD"]; // feels friendly

const friendlyCurrency = (n: number) => (isNaN(n) ? "—" : n.toLocaleString(undefined, { style: "currency", currency: "USD", maximumFractionDigits: 0 }));

// Default demo data
const demoSpend = {
  income: 5500,
  housing: 1800,
  food: 700,
  transport: 350,
  utilities: 250,
  insurance: 300,
  debt: 250,
  fun: 400,
  other: 300,
  savings: 1150, // derived in UI but keep for demo
};

const goalPresets = [
  { id: "emergency", label: "Build Emergency Fund (3–6 mo)", icon: "🛟" },
  { id: "debt", label: "Pay Down High-Interest Debt", icon: "💳" },
  { id: "purchase", label: "Save for Big Purchase", icon: "🎯" },
  { id: "retire", label: "Invest for Retirement", icon: "🌱" },
  { id: "grow", label: "Grow Wealth (General Investing)", icon: "📈" },
];

export default function PerFiApp() {
  const [step, setStep] = useState(0);
  const [demoMode, setDemoMode] = useState(true);

  // Intake state
  const [age, setAge] = useState("25-34");
  const [region, setRegion] = useState("US");
  const [employment, setEmployment] = useState("employed");
  const [income, setIncome] = useState(demoSpend.income.toString());
  const [hasDebt, setHasDebt] = useState(true);

  // Quick expense inputs
  const [housing, setHousing] = useState(demoSpend.housing.toString());
  const [food, setFood] = useState(demoSpend.food.toString());
  const [transport, setTransport] = useState(demoSpend.transport.toString());
  const [utilities, setUtilities] = useState(demoSpend.utilities.toString());
  const [insurance, setInsurance] = useState(demoSpend.insurance.toString());
  const [debt, setDebt] = useState(demoSpend.debt.toString());
  const [fun, setFun] = useState(demoSpend.fun.toString());
  const [other, setOther] = useState(demoSpend.other.toString());

  // Goals & risk
  const [primaryGoal, setPrimaryGoal] = useState("emergency");
  const [goalAmount, setGoalAmount] = useState("5000");
  const [goalTimeline, setGoalTimeline] = useState("12");
  const [risk, setRisk] = useState("balanced"); // safe | balanced | growth

  // Derived
  const num = (s: string) => ({ val: parseFloat(s || "0"), ok: !!s && !isNaN(parseFloat(s)) });
  const inc = num(income).val || 0;
  const exp = num(housing).val + num(food).val + num(transport).val + num(utilities).val + num(insurance).val + num(debt).val + num(fun).val + num(other).val;
  const sav = Math.max(0, inc - exp);
  const savingsRate = inc ? (sav / inc) * 100 : 0;

  const spendChartData = useMemo(() => {
    return [
      { name: "Housing", value: num(housing).val },
      { name: "Food", value: num(food).val },
      { name: "Transport", value: num(transport).val },
      { name: "Utilities", value: num(utilities).val },
      { name: "Insurance", value: num(insurance).val },
      { name: "Debt", value: num(debt).val },
      { name: "Fun", value: num(fun).val },
      { name: "Other", value: num(other).val },
    ].filter((d) => d.value > 0);
  }, [housing, food, transport, utilities, insurance, debt, fun, other]);

  // Flag rules (simple, transparent)
  const flags = useMemo(() => {
    const f: { type: "red" | "yellow" | "green"; title: string; tip: string }[] = [];
    const hPct = inc ? (num(housing).val / inc) * 100 : 0;
    const foodPct = inc ? (num(food).val / inc) * 100 : 0;
    const debtPct = inc ? (num(debt).val / inc) * 100 : 0;

    if (savingsRate >= 20) f.push({ type: "green", title: "Solid savings rate", tip: "You're saving ≥20% — keep it up." });
    else if (savingsRate >= 10) f.push({ type: "yellow", title: "Okay savings rate", tip: "Aim for 20% by trimming variable spend or boosting income." });
    else f.push({ type: "red", title: "Low savings rate", tip: "Try a 50/30/20 layout or auto-transfer savings on payday." });

    if (hPct > 35) f.push({ type: "red", title: "Housing heavy", tip: "Target housing ≤30–35% of take-home. Consider renegotiating rent or roommates." });
    if (foodPct > 15) f.push({ type: "yellow", title: "Food creeping up", tip: "Batch cook or set a weekly cap; watch delivery fees." });
    if (debtPct > 10) f.push({ type: "yellow", title: "Debt service high", tip: "Consider snowball/avalanche. Refinance if APR is high." });
    if (hasDebt && num(debt).val > 0) f.push({ type: "yellow", title: "Debt present", tip: "Prioritize high-APR cards before investing aggressively." });

    return f;
  }, [inc, housing, food, debt, savingsRate, hasDebt]);

  // Simple allocation suggestion
  const allocation = useMemo(() => {
    if (risk === "safe") return [
      { name: "Cash", pct: 30 },
      { name: "Bonds", pct: 60 },
      { name: "Stocks (Index)", pct: 10 },
    ];
    if (risk === "balanced") return [
      { name: "Cash", pct: 10 },
      { name: "Bonds", pct: 40 },
      { name: "Stocks (Index)", pct: 50 },
    ];
    return [
      { name: "Cash", pct: 5 },
      { name: "Bonds", pct: 20 },
      { name: "Stocks (Index)", pct: 65 },
      { name: "Thematic / REITs", pct: 10 },
    ];
  }, [risk]);

  // Goal engine
  const months = Math.max(1, parseInt(goalTimeline || "1"));
  const target = Math.max(0, parseFloat(goalAmount || "0"));
  const neededPerMonth = target / months;
  const goalStatus = sav >= neededPerMonth ? "on-track" : "off-track";

  const nextStepCopy = {
    emergency: "Auto-transfer on payday to a high-yield savings account. Start with 1 month of expenses, stair-step to 3–6 months.",
    debt: "List balances & APRs. Pay minimums on all, then put extra toward the highest APR (avalanche) or smallest balance (snowball).",
    purchase: "Create a sinking fund named after the item. Separate it from daily checking to avoid spending it.",
    retire: "Use tax-advantaged accounts first (401k/IRA). Dollar-cost average into diversified index funds.",
    grow: "Automate monthly contributions to a low-cost diversified portfolio. Rebalance annually.",
  } as Record<string, string>;

  // Education tips
  const edu = [
    { title: "50/30/20 Rule (Flexible)", body: "Use it as a guideline, not handcuffs. Adjust for HCOL areas by shrinking ‘wants’." },
    { title: "Emergency Fund First", body: "Cash buffer reduces stress and prevents debt spiral when surprises hit." },
    { title: "Dollar-Cost Averaging", body: "Invest a fixed amount on a schedule to smooth out market ups/downs." },
    { title: "Fees Matter", body: "Prefer low-cost index funds/ETFs; small fees compound into big dollars over time." },
  ];

  const resetToDemo = () => {
    setIncome(demoSpend.income.toString());
    setHousing(demoSpend.housing.toString());
    setFood(demoSpend.food.toString());
    setTransport(demoSpend.transport.toString());
    setUtilities(demoSpend.utilities.toString());
    setInsurance(demoSpend.insurance.toString());
    setDebt(demoSpend.debt.toString());
    setFun(demoSpend.fun.toString());
    setOther(demoSpend.other.toString());
  };

  const StepShell: React.FC<{ children: React.ReactNode; headline: string; sub?: string }> = ({ children, headline, sub }) => (
    <Card className="max-w-3xl mx-auto p-6 shadow-lg border-0 bg-white/80 backdrop-blur-md rounded-2xl">
      <div className="space-y-2 mb-6">
        <h2 className="text-2xl font-semibold tracking-tight">{headline}</h2>
        {sub && <p className="text-sm text-muted-foreground">{sub}</p>}
      </div>
      <div className="space-y-4">{children}</div>
      <div className="flex items-center justify-between pt-4">
        <div className="flex items-center gap-3 text-sm text-muted-foreground">
          <Switch checked={demoMode} onCheckedChange={setDemoMode} />
          <span>Demo mode</span>
          <Button variant="ghost" size="sm" onClick={resetToDemo}>Fill sample data</Button>
        </div>
        <div className="flex gap-3">
          {step > 0 && (
            <Button variant="ghost" onClick={() => setStep((s) => Math.max(0, s - 1))}>Back</Button>
          )}
          <Button onClick={() => setStep((s) => s + 1)}>Continue <ArrowRight className="w-4 h-4 ml-2" /></Button>
        </div>
      </div>
      <div className="mt-4">
        <Progress value={((step + 1) / 7) * 100} />
      </div>
    </Card>
  );

  const Intake = (
    <div className="max-w-5xl mx-auto grid gap-6 p-4">
      <AnimatePresence mode="popLayout">
        {step === 0 && (
          <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -12 }}>
            <Card className="max-w-3xl mx-auto p-8 bg-gradient-to-br from-slate-50 to-white rounded-2xl shadow-lg border-0">
              <div className="flex items-center gap-3 mb-3">
                <Wallet className="w-6 h-6" />
                <h1 className="text-3xl font-bold tracking-tight">PerFi</h1>
              </div>
              <p className="text-muted-foreground mb-6">Let’s build your personalized plan in under 2 minutes. One question at a time — no spreadsheets required.</p>
              <div className="flex items-center gap-3">
                <Button size="lg" onClick={() => setStep(1)} className="rounded-2xl">Let’s go</Button>
                <Button variant="ghost" size="lg" className="rounded-2xl" onClick={() => { setStep(6); }}>See demo</Button>
              </div>
              <div className="mt-6 flex items-center gap-2 text-sm text-muted-foreground"><PlayCircle className="w-4 h-4"/> Tip: You can toggle <b className="mx-1">Demo mode</b> at any time.</div>
            </Card>
          </motion.div>
        )}

        {step === 1 && (
          <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -12 }}>
            <StepShell headline="First, tell us a bit about you" sub="Just enough to personalize your plan.">
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div>
                  <Label>Age range</Label>
                  <Select value={age} onValueChange={setAge}>
                    <SelectTrigger className="rounded-xl"><SelectValue placeholder="Select" /></SelectTrigger>
                    <SelectContent>
                      {['<25','25-34','35-44','45-54','55+'].map((a) => (
                        <SelectItem key={a} value={a}>{a}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div>
                  <Label>Region</Label>
                  <Select value={region} onValueChange={setRegion}>
                    <SelectTrigger className="rounded-xl"><SelectValue placeholder="Country/Region" /></SelectTrigger>
                    <SelectContent>
                      {['US','CA','UK','EU','Other'].map((r) => (
                        <SelectItem key={r} value={r}>{r}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div>
                  <Label>Employment</Label>
                  <Select value={employment} onValueChange={setEmployment}>
                    <SelectTrigger className="rounded-xl"><SelectValue placeholder="Status" /></SelectTrigger>
                    <SelectContent>
                      {['student','employed','self-employed','unemployed','other'].map((e) => (
                        <SelectItem key={e} value={e}>{e}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              </div>
            </StepShell>
          </motion.div>
        )}

        {step === 2 && (
          <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -12 }}>
            <StepShell headline="Money coming in" sub="After-tax monthly income (best guess is fine)">
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div>
                  <Label>Monthly income</Label>
                  <Input className="rounded-xl" inputMode="decimal" value={income} onChange={(e) => setIncome(e.target.value)} placeholder="e.g., 4500" />
                </div>
                <div>
                  <Label>Debt present?</Label>
                  <div className="flex items-center gap-3 mt-2">
                    <Switch checked={hasDebt} onCheckedChange={setHasDebt} />
                    <span className="text-sm text-muted-foreground">Credit cards, loans, etc.</span>
                  </div>
                </div>
              </div>
            </StepShell>
          </motion.div>
        )}

        {step === 3 && (
          <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -12 }}>
            <StepShell headline="Money going out" sub="Rough monthly amounts — no need to be exact.">
              <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                {[
                  { label: "Housing", val: housing, set: setHousing },
                  { label: "Food", val: food, set: setFood },
                  { label: "Transport", val: transport, set: setTransport },
                  { label: "Utilities", val: utilities, set: setUtilities },
                  { label: "Insurance", val: insurance, set: setInsurance },
                  { label: "Debt", val: debt, set: setDebt },
                  { label: "Fun", val: fun, set: setFun },
                  { label: "Other", val: other, set: setOther },
                ].map((x) => (
                  <div key={x.label}>
                    <Label>{x.label}</Label>
                    <Input className="rounded-xl" inputMode="decimal" value={x.val} onChange={(e) => x.set(e.target.value)} />
                  </div>
                ))}
              </div>
              <div className="mt-2 text-sm text-muted-foreground">Total expenses: <b>{friendlyCurrency(exp)}</b> • Estimated savings: <b>{friendlyCurrency(sav)}</b> ({Math.round(savingsRate)}%)</div>
            </StepShell>
          </motion.div>
        )}

        {step === 4 && (
          <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -12 }}>
            <StepShell headline="Your main goal" sub="We’ll tailor your plan.">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {goalPresets.map((g) => (
                  <Button key={g.id} variant={primaryGoal === g.id ? "default" : "outline"} className="justify-start rounded-2xl" onClick={() => setPrimaryGoal(g.id)}>
                    <span className="mr-2 text-lg">{g.icon}</span> {g.label}
                  </Button>
                ))}
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-2">
                <div>
                  <Label>Target amount ($)</Label>
                  <Input className="rounded-xl" value={goalAmount} onChange={(e) => setGoalAmount(e.target.value)} />
                </div>
                <div>
                  <Label>Timeline (months)</Label>
                  <Input className="rounded-xl" value={goalTimeline} onChange={(e) => setGoalTimeline(e.target.value)} />
                </div>
                <div>
                  <Label>Status</Label>
                  <div className="mt-2 flex items-center gap-2">
                    <Badge variant={goalStatus === "on-track" ? "default" : "destructive"} className="rounded-full">{goalStatus === "on-track" ? "On track" : "Off track"}</Badge>
                    <span className="text-sm text-muted-foreground">Need {friendlyCurrency(neededPerMonth)} / mo</span>
                  </div>
                </div>
              </div>
            </StepShell>
          </motion.div>
        )}

        {step === 5 && (
          <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -12 }}>
            <StepShell headline="Investing style" sub="Pick what feels right today — you can change later.">
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                {[
                  { id: "safe", title: "Very Safe", desc: "Steady, low risk" },
                  { id: "balanced", title: "Balanced", desc: "Mix of growth & safety" },
                  { id: "growth", title: "Growth", desc: "Higher risk / reward" },
                ].map((rO) => (
                  <Card key={rO.id} className={`rounded-2xl p-4 cursor-pointer ${risk === rO.id ? 'ring-2 ring-indigo-500' : ''}`} onClick={() => setRisk(rO.id)}>
                    <h4 className="font-semibold">{rO.title}</h4>
                    <p className="text-sm text-muted-foreground">{rO.desc}</p>
                  </Card>
                ))}
              </div>
            </StepShell>
          </motion.div>
        )}

        {step === 6 && (
          <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -12 }}>
            <Card className="max-w-5xl mx-auto p-6 shadow-lg border-0 rounded-2xl">
              <div className="flex items-center gap-3 mb-4">
                <Settings2 className="w-5 h-5" />
                <h2 className="text-2xl font-semibold tracking-tight">Your personalized plan</h2>
              </div>
              <Tabs defaultValue="spend" className="w-full">
                <TabsList className="rounded-2xl">
                  <TabsTrigger value="spend">Consumption</TabsTrigger>
                  <TabsTrigger value="invest">Investing</TabsTrigger>
                  <TabsTrigger value="learn">Learn</TabsTrigger>
                </TabsList>

                <TabsContent value="spend" className="mt-4">
                  <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                    <Card className="lg:col-span-2 p-4 rounded-2xl">
                      <div className="flex items-center justify-between mb-2">
                        <h3 className="font-semibold">Spending Breakdown</h3>
                        <Badge variant="secondary" className="rounded-full">Savings: {friendlyCurrency(sav)} ({Math.round(savingsRate)}%)</Badge>
                      </div>
                      <div className="h-72">
                        <ResponsiveContainer width="100%" height="100%">
                          <PieChart>
                            <Pie data={spendChartData} dataKey="value" nameKey="name" innerRadius={60} outerRadius={100} paddingAngle={2}>
                              {spendChartData.map((_, i) => (
                                <Cell key={i} fill={palette[i % palette.length]} />
                              ))}
                            </Pie>
                            <ReTooltip formatter={(v: any, n: any) => [`$${Number(v).toLocaleString()}`, n]} />
                            <Legend />
                          </PieChart>
                        </ResponsiveContainer>
                      </div>
                    </Card>

                    <Card className="p-4 rounded-2xl">
                      <h3 className="font-semibold mb-3 flex items-center gap-2"><Flag className="w-4 h-4"/> Flags & Quick Wins</h3>
                      <div className="space-y-3 max-h-72 overflow-auto pr-2">
                        {flags.map((f, i) => (
                          <div key={i} className={`rounded-xl p-3 border ${f.type === 'red' ? 'bg-red-50 border-red-200' : f.type === 'green' ? 'bg-emerald-50 border-emerald-200' : 'bg-amber-50 border-amber-200'}`}>
                            <div className="flex items-center gap-2 font-medium">
                              {f.type === 'red' && <AlertTriangle className="w-4 h-4 text-red-600"/>}
                              {f.type === 'yellow' && <AlertTriangle className="w-4 h-4 text-amber-600"/>}
                              {f.type === 'green' && <Check className="w-4 h-4 text-emerald-600"/>}
                              {f.title}
                            </div>
                            <p className="text-sm text-muted-foreground mt-1">{f.tip}</p>
                          </div>
                        ))}
                      </div>
                    </Card>

                    <Card className="lg:col-span-3 p-4 rounded-2xl">
                      <h3 className="font-semibold mb-3 flex items-center gap-2"><TrendingUp className="w-4 h-4"/> Recommendation</h3>
                      <div className="text-sm leading-relaxed text-slate-700">
                        {primaryGoal === 'emergency' && (
                          <p>Set up an automatic transfer of <b>{friendlyCurrency(Math.min(sav, neededPerMonth))}</b> each payday into a high-yield savings account until you hit <b>{friendlyCurrency(target)}</b>. You currently need <b>{friendlyCurrency(neededPerMonth)}</b>/mo; your estimated capacity is <b>{friendlyCurrency(sav)}</b>.</p>
                        )}
                        {primaryGoal === 'debt' && (
                          <p>List all balances and APRs. Pay minimums on all accounts, then direct extra cash (<b>{friendlyCurrency(sav)}</b>/mo) to the highest APR (avalanche) or smallest balance (snowball). Refinance any APR &gt; 18% if possible.</p>
                        )}
                        {primaryGoal === 'purchase' && (
                          <p>Create a named sinking fund for your goal and move <b>{friendlyCurrency(neededPerMonth)}</b>/mo. Park it in high-yield savings or short-term T‑Bills if timeline &gt; 6 months.</p>
                        )}
                        {primaryGoal === 'retire' && (
                          <p>Max employer match first. Automate contributions to a diversified index fund mix based on your risk setting. Increase contribution rate by 1% every quarter until you reach 15%+.</p>
                        )}
                        {primaryGoal === 'grow' && (
                          <p>Automate recurring monthly investments (<b>{friendlyCurrency(Math.max(100, Math.min(sav, 500)))}</b> to start) into low-cost index ETFs. Rebalance annually and avoid chasing trends.</p>
                        )}
                        <div className="mt-3 text-xs text-muted-foreground">Note: This is educational guidance, not financial advice.</div>
                      </div>
                    </Card>
                  </div>
                </TabsContent>

                <TabsContent value="invest" className="mt-4">
                  <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                    <Card className="p-4 rounded-2xl lg:col-span-2">
                      <h3 className="font-semibold mb-3">Suggested Allocation ({risk})</h3>
                      <div className="h-64">
                        <ResponsiveContainer width="100%" height="100%">
                          <BarChart data={allocation.map((a) => ({ ...a, value: a.pct }))}>
                            <CartesianGrid strokeDasharray="3 3" />
                            <XAxis dataKey="name" />
                            <YAxis unit="%" />
                            <ReTooltip formatter={(v: any) => [`${v}%`, "Allocation"]} />
                            <Legend />
                            <Bar dataKey="value" name="%">
                              {allocation.map((_, i) => (
                                <Cell key={i} fill={palette[i % palette.length]} />
                              ))}
                            </Bar>
                          </BarChart>
                        </ResponsiveContainer>
                      </div>
                      <div className="mt-4 text-sm text-muted-foreground">
                        Aim to invest a consistent monthly amount. Based on your current estimate, you could invest around <b>{friendlyCurrency(Math.max(0, Math.floor(sav * 0.6)))}</b>/mo after meeting your savings goal.
                      </div>
                    </Card>

                    <Card className="p-4 rounded-2xl">
                      <h3 className="font-semibold mb-2 flex items-center gap-2"><BookOpen className="w-4 h-4"/> Learn & Get Started</h3>
                      <div className="space-y-2 text-sm">
                        <a className="block p-2 rounded-xl hover:bg-slate-50 border" href="https://www.robinhood.com" target="_blank" rel="noreferrer">Open a starter brokerage (Robinhood)</a>
                        <a className="block p-2 rounded-xl hover:bg-slate-50 border" href="https://www.vanguard.com" target="_blank" rel="noreferrer">Explore low-cost index funds (Vanguard)</a>
                        <a className="block p-2 rounded-xl hover:bg-slate-50 border" href="https://www.fidelity.com" target="_blank" rel="noreferrer">Brokerage with strong research tools (Fidelity)</a>
                        <a className="block p-2 rounded-xl hover:bg-slate-50 border" href="https://www.public.com" target="_blank" rel="noreferrer">Social & education-focused investing (Public)</a>
                        <a className="block p-2 rounded-xl hover:bg-slate-50 border" href="https://www.investopedia.com/terms/d/dollarcostaveraging.asp" target="_blank" rel="noreferrer">What is Dollar‑Cost Averaging?</a>
                      </div>
                      <p className="text-xs text-muted-foreground mt-3">External links are for education; PerFi is not affiliated with these providers.</p>
                    </Card>

                    <Card className="lg:col-span-3 p-4 rounded-2xl">
                      <h3 className="font-semibold mb-2">Action Plan</h3>
                      <ul className="list-disc pl-5 text-sm space-y-1 text-slate-700">
                        <li>Automate contributions right after payday (avoid timing the market).</li>
                        <li>Use tax-advantaged accounts when eligible (401k/IRA). Consider Roth vs. Traditional based on tax bracket.</li>
                        <li>Keep an emergency fund before taking high risk.</li>
                        <li>Rebalance annually; avoid frequent trading.</li>
                      </ul>
                    </Card>
                  </div>
                </TabsContent>

                <TabsContent value="learn" className="mt-4">
                  <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-4">
                    {edu.map((e, i) => (
                      <Card key={i} className="p-4 rounded-2xl">
                        <h4 className="font-semibold mb-1">{e.title}</h4>
                        <p className="text-sm text-muted-foreground">{e.body}</p>
                      </Card>
                    ))}
                  </div>
                  <Card className="p-4 rounded-2xl mt-4">
                    <h3 className="font-semibold mb-2 flex items-center gap-2"><Info className="w-4 h-4"/> How we calculate flags</h3>
                    <p className="text-sm text-muted-foreground">Rules of thumb: Housing ≤ 30–35% of take‑home, Food ≤ 10–15%, Debt service ≤ 10–15%, and target savings ≥ 20% as a north star. These are guidelines; adjust for your situation.</p>
                  </Card>
                </TabsContent>
              </Tabs>

              <div className="mt-6 flex items-center justify-between">
                <div className="text-sm text-muted-foreground">This tool is for education, not financial advice.</div>
                <div className="flex gap-3">
                  <Button variant="outline" className="rounded-2xl" onClick={() => setStep(1)}>Edit inputs</Button>
                  <Button className="rounded-2xl" onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}>Start over</Button>
                </div>
              </div>
            </Card>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );

  return (
    <div className="min-h-screen bg-gradient-to-br from-indigo-50 via-white to-emerald-50 py-10">
      <div className="max-w-6xl mx-auto px-4">
        {Intake}
      </div>
      <footer className="max-w-6xl mx-auto px-4 mt-10 pb-10 text-xs text-slate-500">
        Built for Hackathon • PerFi — Personalized Finance • Education-first design
      </footer>
    </div>
  );
}
