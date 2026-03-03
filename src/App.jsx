import { useState, useEffect, useCallback, useRef, useMemo } from "react";

/*
 ████████╗ █████╗ ██╗  ██╗     ██╗██╗   ██╗ ██████╗  █████╗  █████╗ ██████╗ 
 ╚══██╔══╝██╔══██╗╚██╗██╔╝     ██║██║   ██║██╔════╝ ██╔══██╗██╔══██╗██╔══██╗
    ██║   ███████║ ╚███╔╝      ██║██║   ██║██║  ███╗███████║███████║██║  ██║
    ██║   ██╔══██║ ██╔██╗ ██   ██║██║   ██║██║   ██║██╔══██║██╔══██║██║  ██║
    ██║   ██║  ██║██╔╝ ██╗╚█████╔╝╚██████╔╝╚██████╔╝██║  ██║██║  ██║██████╔╝
    ╚═╝   ╚═╝  ╚═╝╚═╝  ╚═╝ ╚════╝  ╚═════╝  ╚═════╝ ╚═╝  ╚═╝╚═╝  ╚═╝╚═════╝ 
  v2.0 — Dark Premium Edition
*/

// ═══════════════════════════════════════════
// DATA LAYER
// ═══════════════════════════════════════════

const VISA_TYPES = [
  { id: "h1b", label: "H-1B", desc: "Specialty occupation", resident: true },
  { id: "l1", label: "L-1", desc: "Intra-company transfer", resident: true },
  { id: "green_card", label: "Green Card", desc: "Permanent resident", resident: true },
  { id: "citizen", label: "US Citizen", desc: "Naturalized/born", resident: true },
  { id: "f1_opt", label: "F-1 / OPT", desc: "Student/training — may need 1040-NR", resident: false },
  { id: "h4_ead", label: "H-4 EAD", desc: "Dependent with work auth", resident: true },
];

const INCOME_SOURCES = [
  { id: "w2", label: "W-2 Salary", icon: "💼" },
  { id: "esop", label: "ESOP / RSU / Stock Options", icon: "📈" },
  { id: "rental_india", label: "Indian Rental Income", icon: "🏠" },
  { id: "property_sale_india", label: "Sold Indian Property", icon: "🏗️" },
  { id: "nro_nre", label: "NRO / NRE Interest", icon: "🏦" },
  { id: "fd_india", label: "Indian FD Interest", icon: "📋" },
  { id: "mutual_fund_india", label: "Indian Mutual Funds", icon: "📊" },
  { id: "capital_gains_us", label: "US Capital Gains / Crypto", icon: "💹" },
  { id: "freelance", label: "1099 / Freelance", icon: "💻" },
  { id: "dividend_us", label: "US Dividends", icon: "💵" },
];

const INDIAN_ASSETS = [
  { id: "bank_accounts", label: "NRO / NRE / Savings Accounts", icon: "🏦" },
  { id: "property", label: "Real Estate", icon: "🏘️" },
  { id: "mutual_funds", label: "Mutual Funds", icon: "📊" },
  { id: "fixed_deposits", label: "Fixed Deposits", icon: "📋" },
  { id: "ppf_epf", label: "PPF / EPF", icon: "🔒" },
  { id: "stocks_india", label: "Indian Stocks (Demat)", icon: "📈" },
  { id: "gold_bonds", label: "Gold / SGB", icon: "🥇" },
  { id: "insurance", label: "LIC / Insurance", icon: "🛡️" },
  { id: "nps", label: "NPS", icon: "🏛️" },
];

const FILING_STATUSES = [
  { id: "single", label: "Single", std_deduction: 15000 },
  { id: "mfj", label: "Married Filing Jointly", std_deduction: 30000 },
  { id: "mfs", label: "Married Filing Separately", std_deduction: 15000 },
  { id: "hoh", label: "Head of Household", std_deduction: 22500 },
];

const US_STATES = [
  { id: "CA", label: "California", tax: "high", rate: "13.3% max" },
  { id: "NY", label: "New York", tax: "high", rate: "10.9% max" },
  { id: "NJ", label: "New Jersey", tax: "high", rate: "10.75% max" },
  { id: "TX", label: "Texas", tax: "none", rate: "0%" },
  { id: "WA", label: "Washington", tax: "none", rate: "0% (7% on cap gains)" },
  { id: "FL", label: "Florida", tax: "none", rate: "0%" },
  { id: "IL", label: "Illinois", tax: "mid", rate: "4.95% flat" },
  { id: "MA", label: "Massachusetts", tax: "mid", rate: "5% + 4% surtax >$1M" },
  { id: "GA", label: "Georgia", tax: "mid", rate: "5.49% max" },
  { id: "VA", label: "Virginia", tax: "mid", rate: "5.75% max" },
  { id: "NC", label: "North Carolina", tax: "mid", rate: "4.5% flat" },
  { id: "PA", label: "Pennsylvania", tax: "mid", rate: "3.07% flat" },
  { id: "MD", label: "Maryland", tax: "high", rate: "5.75% + county" },
  { id: "CO", label: "Colorado", tax: "mid", rate: "4.4% flat" },
  { id: "AZ", label: "Arizona", tax: "low", rate: "2.5% flat" },
  { id: "MN", label: "Minnesota", tax: "high", rate: "9.85% max" },
  { id: "CT", label: "Connecticut", tax: "high", rate: "6.99% max" },
  { id: "OR", label: "Oregon", tax: "high", rate: "9.9% max" },
  { id: "OH", label: "Ohio", tax: "low", rate: "3.5% max" },
  { id: "MI", label: "Michigan", tax: "mid", rate: "4.25% flat" },
  { id: "OTHER", label: "Other State", tax: "mid", rate: "Varies" },
];

const TAX_FORMS_DB = {
  "1040": { name: "Form 1040", title: "Individual Income Tax Return", desc: "Your main federal return. Everything flows into this.", cat: "core", always: true, priority: 1 },
  "1040NR": { name: "Form 1040-NR", title: "Nonresident Alien Return", desc: "If you're a nonresident alien (F-1 first 5 years, first-year H-1B choice), you file this instead of 1040.", cat: "core", triggers: ["_nonresident"], priority: 1 },
  "W2": { name: "W-2", title: "Wage & Tax Statement", desc: "Employer-issued. Shows salary, federal/state tax withheld, RSU income (Box 1 includes vested RSU value — don't double-count).", cat: "income", triggers: ["w2"], priority: 2 },
  "schedule_d": { name: "Schedule D", title: "Capital Gains & Losses", desc: "All stock sales, crypto, property sales. Net gains/losses flow to 1040 line 7. Remember: $3,000 annual loss limit, excess carries forward.", cat: "income", triggers: ["esop", "capital_gains_us", "mutual_fund_india", "property_sale_india"], priority: 3 },
  "form_8949": { name: "Form 8949", title: "Sales & Dispositions of Capital Assets", desc: "Every single stock/crypto/asset sale listed here. Feeds Schedule D. Verify cost basis — brokers often get RSU basis WRONG.", cat: "income", triggers: ["esop", "capital_gains_us", "property_sale_india"], priority: 3 },
  "schedule_e": { name: "Schedule E", title: "Rental Income", desc: "Indian rental income in USD. Deduct: property tax, repairs, insurance, management fees, depreciation (27.5yr US rules). Net income flows to 1040.", cat: "income", triggers: ["rental_india"], priority: 3 },
  "form_1116": { name: "Form 1116", title: "Foreign Tax Credit", desc: "YOUR BEST FRIEND. Claim credit for every rupee of tax paid to India — TDS on interest, rental, capital gains. Avoids double taxation per DTAA.", cat: "cross_border", triggers: ["rental_india", "nro_nre", "fd_india", "mutual_fund_india", "property_sale_india"], priority: 2 },
  "fbar": { name: "FinCEN 114 (FBAR)", title: "Foreign Bank Account Report", desc: "If Indian accounts exceeded $10,000 AGGREGATE at ANY point during the year — MUST file. Filed separately at BSA E-Filing, NOT with 1040. Penalty: $10,000+ per account for non-filing.", cat: "cross_border", triggers: ["bank_accounts"], priority: 1 },
  "form_8938": { name: "Form 8938 (FATCA)", title: "Foreign Financial Assets", desc: "Threshold: $50K/$100K (single/MFJ) on Dec 31, or $75K/$150K at any point. Covers ALL Indian financial assets. Filed WITH your 1040.", cat: "cross_border", triggers: ["bank_accounts", "property", "mutual_funds", "fixed_deposits", "stocks_india", "ppf_epf", "nps"], priority: 2 },
  "schedule_b": { name: "Schedule B", title: "Interest & Dividends", desc: "Report NRO/NRE/FD interest and dividends. CRITICAL: Part III asks about foreign accounts — you MUST answer YES.", cat: "income", triggers: ["nro_nre", "fd_india", "dividend_us"], priority: 3 },
  "form_3520": { name: "Form 3520", title: "Foreign Trust Reporting", desc: "EPF/PPF may be classified as foreign trusts by IRS. Gray area — but penalties for non-filing are steep ($10,000 minimum). Consider filing to be safe.", cat: "cross_border", triggers: ["ppf_epf"], priority: 4 },
  "form_8621": { name: "Form 8621 (PFIC)", title: "Passive Foreign Investment Co.", desc: "Indian mutual funds = PFICs. One form PER FUND. Default taxation is punitive — highest rate + interest charge on excess distributions. Seriously consider liquidating.", cat: "cross_border", triggers: ["mutual_funds"], priority: 2 },
  "schedule_c": { name: "Schedule C", title: "Business Profit/Loss", desc: "Freelance/1099 income minus business expenses. Net profit subject to self-employment tax (15.3%).", cat: "income", triggers: ["freelance"], priority: 3 },
  "schedule_se": { name: "Schedule SE", title: "Self-Employment Tax", desc: "Social Security (12.4%) + Medicare (2.9%) on freelance net income. Ouch, but half is deductible on 1040.", cat: "income", triggers: ["freelance"], priority: 3 },
  "form_6251": { name: "Form 6251", title: "Alternative Minimum Tax", desc: "ISO exercise spread is an AMT preference item. If you exercised ISOs and didn't sell same year, run this calculation. AMT can add tens of thousands to your bill.", cat: "income", triggers: ["esop"], priority: 3 },
  "form_4797": { name: "Form 4797", title: "Sale of Business Property", desc: "If you sold Indian property, the portion attributable to depreciation claimed is recaptured as ordinary income here.", cat: "income", triggers: ["property_sale_india"], priority: 3 },
};

const CPA_COSTS = { base: 150, w2: 0, esop: 200, rental_india: 250, property_sale_india: 350, nro_nre: 100, fd_india: 50, mutual_fund_india: 300, capital_gains_us: 150, freelance: 200, dividend_us: 25, bank_accounts: 100, property: 100, mutual_funds: 0, fixed_deposits: 0, ppf_epf: 150, stocks_india: 75, gold_bonds: 25, insurance: 25, nps: 50 };

const SCENARIO_MODULES = [
  { id: "esop", title: "ESOP / RSU / Stock Options", icon: "📈", gradient: "linear-gradient(135deg, #6366F1, #818CF8)", triggers: ["esop"],
    summary: "Vesting, exercise, sale taxation, AMT, 83(b) elections, cost basis traps",
    topics: ["RSU vs ISO vs NSO — taxation differences", "Vesting = ordinary income at FMV (RSUs)", "ISO exercise → AMT adjustment", "Cost basis: brokers often report $0 for RSUs — verify!", "83(b) election timing and strategy", "Double-counting trap: RSU income in W-2 AND Schedule D", "Sell-to-cover tax implications"],
    suggestedQs: ["I have RSUs that vested this year. How do I report them without double-counting?", "Should I file an 83(b) election for my early-exercise stock options?", "How does AMT work for my ISO exercises? Will I owe extra tax?", "My broker shows $0 cost basis for my RSU sales — what's the correct basis?"] },
  { id: "rental_india", title: "Indian Rental Income", icon: "🏠", gradient: "linear-gradient(135deg, #EC4899, #F472B6)", triggers: ["rental_india"],
    summary: "INR→USD conversion, deductions, depreciation, DTAA credits, Schedule E",
    topics: ["Convert rent using IRS annual average rate", "Deductions: property tax, repairs, management, insurance", "Depreciation: 27.5 years (US rules, even for India property)", "TDS → Form 1116 foreign tax credit", "DTAA Article 6: immovable property", "Schedule E line-by-line"],
    suggestedQs: ["How do I convert my Indian rental income to USD for Schedule E?", "What depreciation can I claim on my Indian apartment?", "I paid 30% TDS in India on my rent — how do I get credit in the US?", "Can I deduct the property management fee I pay in India?"] },
  { id: "property_sale", title: "Indian Property Sale", icon: "🏗️", gradient: "linear-gradient(135deg, #F97316, #FB923C)", triggers: ["property_sale_india"],
    summary: "Capital gains computation, indexation (India) vs US rules, Section 54 conflict, DTAA",
    topics: ["US taxes on worldwide income — sale must be reported", "Cost basis: original purchase price + improvements in USD", "India indexation doesn't apply for US purposes", "LTCG vs STCG holding period: >2 years in India, >1 year in US", "Section 54/54EC reinvestment — not recognized by IRS", "TDS (1% or 20%) → claim as foreign tax credit", "Form 4797 for depreciation recapture if rental property"],
    suggestedQs: ["I sold my flat in India for ₹1.5 crore. How do I calculate US capital gains?", "I reinvested under Section 54 in India — does the US give me any exemption?", "What exchange rate do I use for property I bought 15 years ago?", "The buyer deducted 1% TDS — can I claim this as foreign tax credit?"] },
  { id: "fbar_fatca", title: "FBAR & FATCA", icon: "🏦", gradient: "linear-gradient(135deg, #F59E0B, #FBBF24)", triggers: ["bank_accounts", "fixed_deposits", "ppf_epf", "stocks_india", "mutual_funds", "nps"],
    summary: "Thresholds, what counts, penalties, filing process",
    topics: ["FBAR: $10K aggregate ALL accounts, any single day", "Counts: NRO, NRE, FDs, demat, MF folios, PPF, NPS, insurance CSV", "FATCA: $50K/$100K year-end or $75K/$150K anytime", "FBAR vs FATCA: different agencies, both may be required", "Penalties: $10K/account non-willful, up to 50% willful", "Joint accounts: both holders report", "Filed at bsaefiling.fincen.treas.gov — NOT with 1040"],
    suggestedQs: ["My NRO has ₹2 lakh and NRE has ₹5 lakh — do I need FBAR?", "Does my PPF account count for FBAR reporting?", "What's the difference between FBAR and FATCA — do I file both?", "I forgot to file FBAR for the last 3 years — what should I do?"] },
  { id: "nro_nre", title: "NRO/NRE & FD Interest", icon: "💰", gradient: "linear-gradient(135deg, #14B8A6, #2DD4BF)", triggers: ["nro_nre", "fd_india"],
    summary: "Taxability, TDS credits, DTAA Article 11, Schedule B",
    topics: ["NRO: taxable in both countries, TDS ~30%", "NRE: tax-free in India but TAXABLE in US!", "Claim FTC for TDS via Form 1116", "DTAA Article 11: interest capped at 15% in source country", "Schedule B Part III: must check YES for foreign accounts", "Convert using annual average exchange rate"],
    suggestedQs: ["My NRE FD earned ₹3 lakh interest — is this taxable in the US?", "How do I claim credit for the 30% TDS India took from my NRO interest?", "What exchange rate should I use for converting interest income?", "I have interest from 5 different Indian accounts — how do I report all of them?"] },
  { id: "pfic", title: "Indian Mutual Funds (PFIC)", icon: "⚠️", gradient: "linear-gradient(135deg, #DC3545, #EF4444)", triggers: ["mutual_fund_india"],
    summary: "The costliest NRI mistake — PFIC rules, Form 8621, exit strategy",
    topics: ["Indian MFs = PFICs under US tax law", "Default method: punitive excess distribution taxation", "QEF election: best but needs fund-level data", "Mark-to-Market: annual tax on unrealized gains", "Form 8621: one per fund, every year", "ELSS, debt funds, hybrid — ALL are PFICs", "Recommendation: liquidate and use US index funds"],
    suggestedQs: ["I have SIPs in 4 mutual funds in India — do I really need 4 Form 8621s?", "What's the actual tax I'd pay on my Indian MF gains under PFIC rules?", "Should I just sell all my Indian mutual funds and move to US ETFs?", "My CA said I can ignore PFIC rules — is that risky?"] },
];

const FILING_STEPS = [
  { id: "spt", title: "Determine Tax Residency", icon: "🛂", desc: "The FIRST question: Are you a Resident Alien or Nonresident Alien? This determines which form you file (1040 vs 1040-NR) and your entire tax treatment.",
    tips: ["Green Card holders & citizens: always Resident Alien", "H-1B/L-1: use Substantial Presence Test (183-day formula)", "F-1/OPT: exempt individual for first 5 calendar years — likely Nonresident", "First-year choice: you may be able to choose resident status (dual-status return)", "Use the SPT calculator in the Decision Advisor module"] },
  { id: "gather", title: "Gather Documents", icon: "📁", desc: "Collect everything on your checklist BEFORE opening TurboTax. Missing a single document mid-filing causes 90% of the frustration.",
    tips: ["Priority 1: W-2 and 1099s (US income — you can't file without these)", "Priority 2: Indian bank statements for FBAR (check max balance EVERY month)", "Priority 3: TDS certificates from India (Form 16A from TRACES)", "Priority 4: Brokerage statements with cost basis for stock sales", "Download RBI reference rates for the tax year: rbi.org.in"] },
  { id: "platform", title: "Choose Filing Platform", icon: "🖥️", desc: "Pick your tool based on your complexity level.",
    tips: ["TurboTax Premier ($90): best for RSUs/rental — but weak on FBAR and PFIC", "FreeTaxUSA ($15): surprisingly good for foreign income, great value", "H&R Block Deluxe ($55): decent foreign tax credit support", "FBAR: always filed separately at bsaefiling.fincen.treas.gov", "Form 8621 (PFIC): most software can't handle this — may need manual or CPA"] },
  { id: "income", title: "Report All Income", icon: "💰", desc: "Enter EVERY income source. The IRS matching program WILL catch missing income, and the penalty for foreign income omission is severe.",
    tips: ["W-2: straightforward entry", "RSU income: ALREADY in W-2 Box 1 — do NOT enter again as capital gains for vesting", "Stock sales: verify cost basis on 1099-B (adjust for RSU FMV at vest)", "Indian rental: enter on Schedule E, all amounts in USD", "NRO/NRE/FD interest: Schedule B, convert at annual average rate", "Indian property sale: Schedule D + Form 8949 (potentially Form 4797 for depreciation recapture)"] },
  { id: "deductions", title: "Deductions & Credits", icon: "🏷️", desc: "Maximize legitimate deductions. Foreign Tax Credit is usually the biggest win for NRIs.",
    tips: ["Foreign Tax Credit (Form 1116): claim ALL taxes paid to India", "Standard vs Itemized: use the calculator — standard wins for most after SALT cap", "SALT deduction: capped at $10,000 (painful in CA/NY/NJ)", "Indian property taxes: deductible on Schedule E (against rental income)", "Student loan interest: up to $2,500 above-the-line deduction", "Retirement contributions: 401(k) already in W-2, IRA contribution may be deductible"] },
  { id: "foreign", title: "Foreign Reporting", icon: "🌍", desc: "The part that costs NRIs $10,000+ in penalties when skipped. Do NOT skip this.",
    tips: ["FBAR (FinCEN 114): file at bsaefiling.fincen.treas.gov — deadline April 15 (auto-extended Oct 15)", "List EVERY Indian account: NRO, NRE, savings, FDs, demat, PPF, NPS, MF folios, insurance CSV", "Report MAXIMUM balance during the year (not year-end)", "FATCA (Form 8938): attached to 1040 if thresholds met", "PFIC (Form 8621): one per Indian mutual fund — consider a pro for this", "Form 3520: if you have PPF/EPF — consult a CPA on this gray area"] },
  { id: "review", title: "Review & File", icon: "✅", desc: "Final checks before you submit.",
    tips: ["Verify Schedule B Part III: 'Foreign accounts?' → YES", "Confirm RSU income isn't double-counted (W-2 + Schedule D basis check)", "Check foreign tax credit isn't exceeding the limitation", "Estimated tax: if you owe >$1,000, set up quarterly payments for next year", "E-file federal, then file FBAR separately at FinCEN", "Keep ALL records for 7 years (foreign income extends statute of limitations)", "State return: file separately — most states have their own foreign income rules"] },
];

const CHECKLIST_ITEMS = (profile) => {
  const items = [];
  const src = profile.incomeSources || [];
  const assets = profile.indianAssets || [];
  const add = (id, label, source, url, priority = 2) => items.push({ id, label, source, url, priority });

  add("prior_return", "Prior year tax return (2024)", "Your records", null, 1);
  add("ssn", "SSN / ITIN for you and spouse", "Social Security card", null, 1);
  add("rbi_rates", "RBI reference exchange rates for tax year", "RBI website", "https://www.rbi.org.in/scripts/ReferenceRateArchive.aspx", 1);

  if (src.includes("w2")) {
    add("w2_doc", "W-2 from each employer", "Employer by Jan 31", null, 1);
  }
  if (src.includes("esop")) {
    add("1099b", "1099-B from brokerage (stock sales)", "E*Trade / Schwab / Fidelity", null, 1);
    add("esop_supp", "Equity supplement with lot details & vest dates", "Company equity portal", null, 1);
    add("3921", "Form 3921 (ISO exercises only)", "Employer", null, 2);
    add("vest_schedule", "Vesting schedule with FMV on each vest date", "E*Trade / company HR", null, 2);
  }
  if (src.includes("rental_india")) {
    add("rent_agreement", "Rental agreement + rent receipts (₹)", "Tenant / property manager", null, 2);
    add("prop_tax", "Municipal property tax receipts", "Corporation / panchayat office", null, 2);
    add("repair_bills", "Repair & maintenance bills", "Your records", null, 3);
    add("tds_rental", "Form 26AS or TDS certificate for rental TDS", "TRACES portal", "https://www.tdscpc.gov.in/", 1);
  }
  if (src.includes("property_sale_india")) {
    add("sale_deed", "Sale deed with sale consideration", "Sub-registrar / buyer", null, 1);
    add("purchase_deed", "Original purchase deed + registration cost", "Your records", null, 1);
    add("tds_sale", "TDS certificate for property sale (Form 26QB)", "Buyer / TRACES", "https://www.tdscpc.gov.in/", 1);
    add("improvement_bills", "Improvement / renovation bills (adds to cost basis)", "Your records", null, 2);
  }
  if (src.includes("nro_nre") || src.includes("fd_india")) {
    add("bank_stmts", "NRO/NRE bank statements (Jan-Dec, ALL months)", "Indian bank netbanking — request early, takes 2-3 days", null, 1);
    add("interest_cert", "Interest certificate from each Indian bank", "Bank netbanking or branch", null, 1);
    add("tds_interest", "Form 16A / TDS certificate for interest", "Bank or TRACES portal", "https://www.tdscpc.gov.in/", 2);
  }
  if (src.includes("mutual_fund_india")) {
    add("cas_stmt", "Consolidated Account Statement (CAS)", "MFCentral / CAMS / KFintech", "https://www.mfcentral.com/", 1);
    add("mf_cg", "Capital gains statement from each AMC", "AMC website or MFU", null, 2);
  }
  if (src.includes("capital_gains_us")) {
    add("1099b_us", "1099-B from US brokerage", "Robinhood / Fidelity / Schwab", null, 1);
  }
  if (src.includes("freelance")) {
    add("1099nec", "1099-NEC from all clients", "Clients by Jan 31", null, 1);
    add("biz_expenses", "Business expense records/receipts", "Your records / accounting software", null, 2);
  }
  if (src.includes("dividend_us")) {
    add("1099div", "1099-DIV from brokerage / funds", "Brokerage", null, 1);
  }
  if (assets.includes("bank_accounts") || assets.length > 0) {
    add("fbar_balances", "Max balance for EACH Indian account (check every month)", "Bank statements — find the single highest day", null, 1);
  }
  if (assets.includes("ppf_epf")) {
    add("ppf_stmt", "PPF / EPF annual statement", "Post office / EPFO portal", "https://unifiedportal-mem.epfindia.gov.in/", 2);
  }
  if (assets.includes("nps")) {
    add("nps_stmt", "NPS statement", "NPS CRA", "https://www.npscra.nsdl.co.in/", 2);
  }
  add("passport", "Passport (travel dates for SPT if needed)", "Your passport", null, 3);

  return items.sort((a, b) => a.priority - b.priority);
};

// SYSTEM PROMPTS
const SYSTEM_BASE = `You are TaxJugaad AI — a specialized tax guide for NRI (Non-Resident Indian) professionals filing US taxes with cross-border income/assets.

RULES:
1. EDUCATIONAL GUIDANCE only. Always disclaim: not tax/legal advice.
2. Reference IRS forms, publications, DTAA articles, and specific line numbers when relevant.
3. Simple language. Explain jargon. Users are smart professionals, not tax experts.
4. When uncertain, say so. Tax law has gray areas.
5. Be concise. Every sentence must add value. No filler or repetition.
6. If something triggers penalties or audit risk, flag it PROMINENTLY.
7. Use markdown-style formatting: **bold** for emphasis, bullet points for lists.
8. When discussing amounts, be aware users think in both $ and ₹.

TAX YEAR: 2025 (filing in 2026)
Key rates: Fed brackets 10-37%, LTCG 0/15/20%, NIIT 3.8% above $200K/$250K, SS 6.2% up to $168,600, Medicare 1.45% + 0.9% above $200K
FBAR penalty: $10K+ per account | FATCA: $10K-$50K | PFIC: highest marginal rate + interest
Exchange rate source: IRS annual average or RBI reference rate`;

const getSystemPrompt = (moduleId, profile) => {
  const ctx = profile ? `\nUSER: Visa=${profile.visa||"?"}, Filing=${profile.filingStatus||"?"}, State=${profile.state||"?"}, Salary=$${profile.salary||"?"}, Income=[${(profile.incomeSources||[]).join(",")}], Assets=[${(profile.indianAssets||[]).join(",")}], Years in US=${profile.yearsInUS||"?"}` : "";
  const modules = {
    esop: "\nFOCUS: ESOP/RSU/ISO. Cover: RSU vesting=ordinary income at FMV, ISO exercise=AMT adjustment, NSO exercise=ordinary income on spread, cost basis verification (brokers report $0 for RSUs), 83(b) elections, Schedule D/8949/6251/3921.",
    rental_india: "\nFOCUS: Indian rental income. Cover: INR→USD (IRS annual rate), deductions (property tax/repairs/insurance/management), depreciation (27.5yr US rules), TDS→Form 1116 FTC, DTAA Article 6, Schedule E line-by-line.",
    property_sale: "\nFOCUS: Indian property sale. Cover: cost basis in USD at purchase-date rate, NO indexation for US, holding period (>1yr=LTCG for US), Section 54/54EC NOT recognized by IRS, TDS credit via Form 1116, Form 4797 depreciation recapture, Schedule D/8949.",
    fbar_fatca: "\nFOCUS: FBAR/FATCA. Cover: FBAR $10K aggregate any day, FATCA $50K/$100K or $75K/$150K, what counts (NRO/NRE/FD/demat/MF/PPF/NPS/insurance), penalties, filing at bsaefiling.fincen.treas.gov, FBAR separate from 1040.",
    nro_nre: "\nFOCUS: NRO/NRE/FD interest. Cover: NRO taxable both countries (TDS ~30%), NRE tax-free India but TAXABLE US, FTC via Form 1116, DTAA Article 11, Schedule B Part III=YES, conversion rates.",
    pfic: "\nFOCUS: PFIC. Cover: Indian MFs=PFICs, three methods (QEF/MTM/default Section 1291), Form 8621 per fund, default=punitive (highest rate+interest), QEF best but needs fund data, strong recommendation to liquidate, ALL Indian MFs are PFICs (ELSS/debt/hybrid).",
    general: "\nFOCUS: General NRI tax guidance. Answer any US-India cross-border tax question."
  };
  return SYSTEM_BASE + ctx + (modules[moduleId] || modules.general);
};

// ═══════════════════════════════════════════
// STYLES — DARK PREMIUM THEME
// ═══════════════════════════════════════════

const CSS = `
@import url('https://fonts.googleapis.com/css2?family=Inter:wght@300;400;500;600;700;800&family=JetBrains+Mono:wght@400;500;600&display=swap');

*{margin:0;padding:0;box-sizing:border-box}
:root{
  --bg:#0A0B0F;--bg2:#111318;--bg3:#181B23;--bg4:#1F2330;
  --surface:#14161D;--surface2:#1A1D27;--surface3:#222633;
  --border:#2A2E3B;--border2:#353A4A;
  --text:#E8E9ED;--text2:#9BA1B0;--text3:#6B7280;
  --green:#00D26A;--green2:#00B85C;--green-bg:rgba(0,210,106,0.08);--green-border:rgba(0,210,106,0.2);
  --gold:#FFB800;--gold-bg:rgba(255,184,0,0.08);--gold-border:rgba(255,184,0,0.2);
  --red:#FF4757;--red-bg:rgba(255,71,87,0.08);--red-border:rgba(255,71,87,0.2);
  --blue:#4F8CFF;--blue-bg:rgba(79,140,255,0.08);
  --purple:#A78BFA;--purple-bg:rgba(167,139,250,0.08);
  --r:10px;--r2:14px;--r3:20px;
  --shadow:0 2px 8px rgba(0,0,0,0.3);--shadow2:0 8px 32px rgba(0,0,0,0.4);
}
body{font-family:'Inter',system-ui,sans-serif;background:var(--bg);color:var(--text);line-height:1.6;-webkit-font-smoothing:antialiased}
::selection{background:var(--green);color:var(--bg)}
::-webkit-scrollbar{width:5px}::-webkit-scrollbar-track{background:transparent}::-webkit-scrollbar-thumb{background:var(--border);border-radius:3px}
@keyframes fadeUp{from{opacity:0;transform:translateY(12px)}to{opacity:1;transform:translateY(0)}}
@keyframes fadeIn{from{opacity:0}to{opacity:1}}
@keyframes slideR{from{opacity:0;transform:translateX(16px)}to{opacity:1;transform:translateX(0)}}
@keyframes pulse{0%,100%{opacity:.4}50%{opacity:1}}
@keyframes glow{0%,100%{box-shadow:0 0 20px rgba(0,210,106,0.1)}50%{box-shadow:0 0 40px rgba(0,210,106,0.2)}}
@keyframes gradient{0%{background-position:0% 50%}50%{background-position:100% 50%}100%{background-position:0% 50%}}
.aUp{animation:fadeUp .4s ease forwards}.aFade{animation:fadeIn .3s ease forwards}.aSlide{animation:slideR .4s ease forwards}

@media(max-width:768px){
  .sidebar{display:none !important}
  .sidebar.open{display:flex !important;position:fixed;inset:0;z-index:999;width:100%}
  .main-content{margin-left:0 !important}
  .mobile-header{display:flex !important}
  .grid-2{grid-template-columns:1fr !important}
  .grid-3{grid-template-columns:1fr !important}
  .filing-layout{flex-direction:column !important}
  .filing-nav{flex-direction:row !important;overflow-x:auto;min-width:0 !important}
}
`;

// ═══════════════════════════════════════════
// COMPONENTS
// ═══════════════════════════════════════════

const Badge = ({children,color="var(--green)",bg="var(--green-bg)",border="var(--green-border)"}) => (
  <span style={{display:"inline-flex",alignItems:"center",padding:"3px 10px",borderRadius:"100px",fontSize:"11px",fontWeight:600,color,background:bg,border:`1px solid ${border}`,letterSpacing:".03em",textTransform:"uppercase"}}>{children}</span>
);

const Card = ({children,style={},onClick,className="",...rest}) => (
  <div className={className} onClick={onClick} style={{background:"var(--surface)",borderRadius:"var(--r2)",border:"1px solid var(--border)",padding:"20px",transition:"all .2s",cursor:onClick?"pointer":"default",...style}}
    onMouseEnter={e=>{if(onClick){e.currentTarget.style.borderColor="var(--green)";e.currentTarget.style.background="var(--surface2)"}}}
    onMouseLeave={e=>{if(onClick){e.currentTarget.style.borderColor="var(--border)";e.currentTarget.style.background="var(--surface)"}}}
    {...rest}>{children}</div>
);

const Btn = ({children,onClick,v="primary",sz="md",disabled,style={},icon,full}) => {
  const base = {display:"inline-flex",alignItems:"center",justifyContent:"center",gap:"8px",border:"none",borderRadius:"var(--r)",cursor:disabled?"not-allowed":"pointer",fontFamily:"'Inter',sans-serif",fontWeight:600,transition:"all .2s",opacity:disabled?.4:1,letterSpacing:".01em",width:full?"100%":"auto",
    ...(sz==="sm"?{padding:"8px 14px",fontSize:"12px"}:sz==="lg"?{padding:"14px 28px",fontSize:"15px"}:{padding:"10px 20px",fontSize:"13px"}),
    ...(v==="primary"?{background:"var(--green)",color:"#000"}:v==="secondary"?{background:"var(--green-bg)",color:"var(--green)",border:"1px solid var(--green-border)"}:v==="outline"?{background:"transparent",color:"var(--text2)",border:"1px solid var(--border)"}:v==="ghost"?{background:"transparent",color:"var(--text2)"}:v==="danger"?{background:"var(--red)",color:"#fff"}:v==="gold"?{background:"var(--gold)",color:"#000"}:{}),
    ...style};
  return <button onClick={onClick} disabled={disabled} style={base} onMouseEnter={e=>{if(!disabled)e.currentTarget.style.transform="translateY(-1px)"}} onMouseLeave={e=>{if(!disabled)e.currentTarget.style.transform="translateY(0)"}}>{icon&&<span>{icon}</span>}{children}</button>;
};

const Progress = ({value,max,color="var(--green)"}) => (
  <div style={{display:"flex",alignItems:"center",gap:"10px",width:"100%"}}>
    <div style={{flex:1,height:"4px",background:"var(--bg3)",borderRadius:"2px",overflow:"hidden"}}>
      <div style={{width:`${(value/max)*100}%`,height:"100%",background:color,borderRadius:"2px",transition:"width .5s ease"}}/>
    </div>
    <span style={{fontSize:"12px",fontWeight:600,color,whiteSpace:"nowrap",fontFamily:"'JetBrains Mono',monospace"}}>{value}/{max}</span>
  </div>
);

const Chip = ({label,selected,onClick,icon}) => (
  <button onClick={onClick} style={{display:"inline-flex",alignItems:"center",gap:"8px",padding:"10px 16px",borderRadius:"var(--r)",cursor:"pointer",fontFamily:"'Inter',sans-serif",fontSize:"13px",fontWeight:500,border:selected?"1.5px solid var(--green)":"1px solid var(--border)",background:selected?"var(--green-bg)":"var(--surface)",color:selected?"var(--green)":"var(--text)",transition:"all .15s"}}>
    {icon&&<span style={{fontSize:"16px"}}>{icon}</span>}{label}{selected&&<span style={{color:"var(--green)"}}>✓</span>}
  </button>
);

const Disclaimer = () => (
  <div style={{padding:"12px 16px",borderRadius:"var(--r)",background:"var(--gold-bg)",border:"1px solid var(--gold-border)",fontSize:"11px",color:"var(--gold)",lineHeight:1.5,display:"flex",gap:"8px",marginTop:"20px"}}>
    <span style={{flexShrink:0}}>⚠️</span>
    <span><strong>Disclaimer:</strong> TaxJugaad provides educational guidance only — not tax, legal, or financial advice. Consult a qualified CPA for your specific situation.</span>
  </div>
);

const StatBox = ({label,value,sub,color="var(--green)"}) => (
  <div style={{padding:"16px 20px",background:"var(--surface)",border:"1px solid var(--border)",borderRadius:"var(--r2)"}}>
    <div style={{fontSize:"11px",color:"var(--text3)",fontWeight:500,textTransform:"uppercase",letterSpacing:".06em",marginBottom:"4px"}}>{label}</div>
    <div style={{fontSize:"24px",fontWeight:800,color,fontFamily:"'JetBrains Mono',monospace",letterSpacing:"-1px"}}>{value}</div>
    {sub&&<div style={{fontSize:"11px",color:"var(--text3)",marginTop:"2px"}}>{sub}</div>}
  </div>
);

// ═══════════════════════════════════════════
// AI CHAT
// ═══════════════════════════════════════════

const AIChat = ({moduleId,profile,isOpen,onClose}) => {
  const [msgs,setMsgs] = useState([]);
  const [input,setInput] = useState("");
  const [loading,setLoading] = useState(false);
  const endRef = useRef(null);
  const inputRef = useRef(null);
  const mod = SCENARIO_MODULES.find(m=>m.id===moduleId);

  useEffect(()=>{if(isOpen&&msgs.length===0)setMsgs([{role:"assistant",content:getWelcome(moduleId)}])},[isOpen,moduleId]);
  useEffect(()=>{endRef.current?.scrollIntoView({behavior:"smooth"})},[msgs]);
  useEffect(()=>{if(isOpen)setTimeout(()=>inputRef.current?.focus(),100)},[isOpen]);

  const getWelcome = (id) => ({
    esop:"Hey! Let's navigate your ESOP/RSU/ISO taxation. This trips up even experienced filers — the AMT interaction, cost basis issues, and double-counting traps are real. What would you like to understand?",
    rental_india:"Namaste! Let's sort your Indian rental income. We'll cover conversion, deductions, depreciation, and making sure you claim your foreign tax credit. What's on your mind?",
    property_sale:"Let's tackle your Indian property sale. This is complex — US doesn't recognize Section 54 reinvestment, and the cost basis calculation differs from India. What do you need help with?",
    fbar_fatca:"Welcome! FBAR/FATCA compliance is where NRIs face the biggest penalty risk — $10K+ per unreported account. Let's make sure you're covered. Ask away!",
    nro_nre:"Hi! Let's sort your Indian account interest. Surprise: NRE interest is tax-free in India but fully taxable in the US. Let's make sure you report correctly and claim all credits.",
    pfic:"⚠️ Important: Indian mutual funds get the most punitive tax treatment in the US code. I'll help you understand options and whether to exit. What's your situation?",
    general:"Hey! I'm TaxJugaad AI. Ask me anything about US-India cross-border taxes — forms, ESOPs, FBAR, rental income, property sales, PFICs. Fire away.",
  }[id]||"How can I help with your NRI taxes?");

  const send = async () => {
    if(!input.trim()||loading)return;
    const userMsg = {role:"user",content:input.trim()};
    setMsgs(p=>[...p,userMsg]);setInput("");setLoading(true);
    try{
      const res = await fetch("https://api.anthropic.com/v1/messages",{method:"POST",headers:{"Content-Type":"application/json"},
        body:JSON.stringify({model:"claude-sonnet-4-20250514",max_tokens:1000,system:getSystemPrompt(moduleId,profile),
          messages:[...msgs.filter(m=>m.role!=="system"),userMsg].map(m=>({role:m.role,content:m.content}))})});
      const data = await res.json();
      setMsgs(p=>[...p,{role:"assistant",content:data.content?.map(c=>c.text||"").join("")||"Sorry, couldn't process that."}]);
    }catch{setMsgs(p=>[...p,{role:"assistant",content:"Connection error. Please try again."}])}
    setLoading(false);
  };

  if(!isOpen)return null;

  const suggestedQs = mod?.suggestedQs || ["What forms do I need as an NRI?","How do I avoid double taxation?","Explain FBAR vs FATCA","What's the biggest NRI tax mistake?"];

  return (
    <div style={{position:"fixed",inset:0,zIndex:1000,background:"rgba(0,0,0,.7)",backdropFilter:"blur(8px)",display:"flex",justifyContent:"center",alignItems:"center"}} onClick={onClose}>
      <div onClick={e=>e.stopPropagation()} style={{width:"min(720px,95vw)",height:"min(80vh,700px)",background:"var(--bg2)",borderRadius:"var(--r3)",display:"flex",flexDirection:"column",boxShadow:"var(--shadow2)",border:"1px solid var(--border)",overflow:"hidden",animation:"fadeUp .3s ease"}}>
        <div style={{padding:"16px 20px",borderBottom:"1px solid var(--border)",display:"flex",justifyContent:"space-between",alignItems:"center",background:"var(--surface)"}}>
          <div style={{display:"flex",alignItems:"center",gap:"10px"}}>
            <div style={{width:"32px",height:"32px",borderRadius:"var(--r)",background:"var(--green-bg)",border:"1px solid var(--green-border)",display:"flex",alignItems:"center",justifyContent:"center",fontSize:"16px"}}>🤖</div>
            <div><div style={{fontWeight:700,fontSize:"14px"}}>TaxJugaad AI</div><div style={{fontSize:"11px",color:"var(--text3)"}}>{mod?.title||"General Tax Guidance"}</div></div>
          </div>
          <button onClick={onClose} style={{width:"28px",height:"28px",borderRadius:"6px",border:"1px solid var(--border)",background:"transparent",color:"var(--text3)",cursor:"pointer",fontSize:"16px",display:"flex",alignItems:"center",justifyContent:"center"}}>×</button>
        </div>
        <div style={{flex:1,overflow:"auto",padding:"16px",display:"flex",flexDirection:"column",gap:"12px"}}>
          {msgs.map((m,i)=>(
            <div key={i} style={{display:"flex",justifyContent:m.role==="user"?"flex-end":"flex-start",animation:"fadeUp .2s ease"}}>
              <div style={{maxWidth:"85%",padding:"12px 16px",borderRadius:"12px",fontSize:"13px",lineHeight:1.7,whiteSpace:"pre-wrap",
                ...(m.role==="user"?{background:"var(--green)",color:"#000",borderBottomRightRadius:"4px"}:{background:"var(--surface2)",color:"var(--text)",border:"1px solid var(--border)",borderBottomLeftRadius:"4px"})
              }}>{m.content}</div>
            </div>
          ))}
          {loading&&<div style={{display:"flex",gap:"4px",padding:"12px"}}>{[0,1,2].map(i=><div key={i} style={{width:"6px",height:"6px",borderRadius:"50%",background:"var(--green)",animation:`pulse 1s ease ${i*.15}s infinite`}}/>)}</div>}
          {msgs.length===1&&!loading&&(
            <div style={{padding:"8px 0"}}>
              <div style={{fontSize:"11px",color:"var(--text3)",marginBottom:"8px",fontWeight:500}}>SUGGESTED QUESTIONS</div>
              <div style={{display:"flex",flexDirection:"column",gap:"6px"}}>
                {suggestedQs.map((q,i)=>(
                  <button key={i} onClick={()=>{setInput(q);setTimeout(()=>{inputRef.current?.focus()},50)}}
                    style={{textAlign:"left",padding:"10px 14px",borderRadius:"var(--r)",border:"1px solid var(--border)",background:"var(--surface)",color:"var(--text2)",fontSize:"12px",cursor:"pointer",fontFamily:"'Inter',sans-serif",transition:"all .15s"}}
                    onMouseEnter={e=>{e.currentTarget.style.borderColor="var(--green)";e.currentTarget.style.color="var(--green)"}}
                    onMouseLeave={e=>{e.currentTarget.style.borderColor="var(--border)";e.currentTarget.style.color="var(--text2)"}}>
                    → {q}
                  </button>
                ))}
              </div>
            </div>
          )}
          <div ref={endRef}/>
        </div>
        <div style={{padding:"14px 16px",borderTop:"1px solid var(--border)",background:"var(--surface)"}}>
          <div style={{display:"flex",gap:"8px"}}>
            <input ref={inputRef} value={input} onChange={e=>setInput(e.target.value)} onKeyDown={e=>e.key==="Enter"&&!e.shiftKey&&send()}
              placeholder="Ask about your tax situation..." style={{flex:1,padding:"11px 14px",borderRadius:"var(--r)",border:"1px solid var(--border)",background:"var(--bg3)",color:"var(--text)",fontSize:"13px",fontFamily:"'Inter',sans-serif",outline:"none",transition:"border .2s"}}
              onFocus={e=>e.target.style.borderColor="var(--green)"} onBlur={e=>e.target.style.borderColor="var(--border)"}/>
            <Btn onClick={send} disabled={!input.trim()||loading} icon="↑">Send</Btn>
          </div>
          <div style={{fontSize:"10px",color:"var(--text3)",marginTop:"6px",textAlign:"center"}}>Educational guidance only. Verify with IRS publications or a CPA.</div>
        </div>
      </div>
    </div>
  );
};

// ═══════════════════════════════════════════
// MODULE 1: PROFILE INTAKE (ENHANCED)
// ═══════════════════════════════════════════

const ProfileIntake = ({profile,setProfile,onComplete}) => {
  const [step,setStep] = useState(1);
  const STEPS = 6;
  const up = (k,v) => setProfile(p=>({...p,[k]:v}));
  const tog = (k,item) => setProfile(p=>{const a=p[k]||[];return{...p,[k]:a.includes(item)?a.filter(i=>i!==item):[...a,item]}});

  const canNext = () => {
    if(step===1)return!!profile.visa&&!!profile.yearsInUS;
    if(step===2)return(profile.incomeSources||[]).length>0;
    if(step===3)return true;
    if(step===4)return!!profile.filingStatus&&!!profile.state;
    if(step===5)return!!profile.salary;
    return true;
  };

  return (
    <div className="aUp" style={{maxWidth:"760px",margin:"0 auto"}}>
      <div style={{marginBottom:"28px"}}>
        <Progress value={step} max={STEPS}/>
        <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",marginTop:"8px"}}>
          <span style={{fontSize:"12px",color:"var(--text3)"}}>Step {step} of {STEPS}</span>
          <span style={{fontSize:"12px",color:"var(--green)",fontWeight:600}}>
            {["Immigration","Income","Indian Assets","Filing Details","Financials","Review"][step-1]}
          </span>
        </div>
      </div>

      {step===1&&(
        <div className="aFade">
          <h3 style={{fontSize:"20px",fontWeight:700,marginBottom:"4px"}}>🛂 Immigration & Residency</h3>
          <p style={{color:"var(--text3)",fontSize:"13px",marginBottom:"20px"}}>This determines your tax residency and which forms you file.</p>
          <div style={{display:"grid",gridTemplateColumns:"repeat(auto-fill,minmax(180px,1fr))",gap:"8px"}} className="grid-3">
            {VISA_TYPES.map(v=>(
              <Card key={v.id} onClick={()=>up("visa",v.id)} style={{padding:"14px",border:profile.visa===v.id?"1.5px solid var(--green)":"1px solid var(--border)",background:profile.visa===v.id?"var(--green-bg)":"var(--surface)"}}>
                <div style={{fontWeight:600,fontSize:"14px",color:profile.visa===v.id?"var(--green)":"var(--text)"}}>{v.label}</div>
                <div style={{fontSize:"11px",color:"var(--text3)",marginTop:"2px"}}>{v.desc}</div>
              </Card>
            ))}
          </div>
          <div style={{marginTop:"20px"}}>
            <label style={{fontSize:"12px",fontWeight:600,color:"var(--text2)",display:"block",marginBottom:"8px"}}>How many calendar years have you been in the US?</label>
            <div style={{display:"flex",flexWrap:"wrap",gap:"6px"}}>
              {["< 1 year","1-2 years","3-5 years","5-10 years","10-20 years","20+ years"].map(y=>(
                <Chip key={y} label={y} selected={profile.yearsInUS===y} onClick={()=>up("yearsInUS",y)}/>
              ))}
            </div>
          </div>
          {profile.visa==="f1_opt"&&(
            <div style={{marginTop:"14px",padding:"12px 16px",borderRadius:"var(--r)",background:"var(--gold-bg)",border:"1px solid var(--gold-border)",fontSize:"12px",color:"var(--gold)"}}>
              ⚠️ F-1/OPT: If you've been in the US less than 5 calendar years, you're likely a <strong>Nonresident Alien</strong> and file Form 1040-NR, not 1040. This changes everything.
            </div>
          )}
        </div>
      )}

      {step===2&&(
        <div className="aFade">
          <h3 style={{fontSize:"20px",fontWeight:700,marginBottom:"4px"}}>💰 Income Sources</h3>
          <p style={{color:"var(--text3)",fontSize:"13px",marginBottom:"20px"}}>Select ALL that apply. We'll tailor your entire tax map based on these.</p>
          <div style={{display:"grid",gridTemplateColumns:"repeat(auto-fill,minmax(220px,1fr))",gap:"8px"}} className="grid-2">
            {INCOME_SOURCES.map(s=>{const sel=(profile.incomeSources||[]).includes(s.id);return(
              <Card key={s.id} onClick={()=>tog("incomeSources",s.id)} style={{padding:"14px",border:sel?"1.5px solid var(--green)":"1px solid var(--border)",background:sel?"var(--green-bg)":"var(--surface)"}}>
                <div style={{display:"flex",alignItems:"center",gap:"10px"}}>
                  <span style={{fontSize:"20px"}}>{s.icon}</span>
                  <span style={{fontWeight:600,fontSize:"13px",color:sel?"var(--green)":"var(--text)"}}>{s.label}</span>
                  {sel&&<span style={{marginLeft:"auto",color:"var(--green)"}}>✓</span>}
                </div>
              </Card>
            )})}
          </div>
        </div>
      )}

      {step===3&&(
        <div className="aFade">
          <h3 style={{fontSize:"20px",fontWeight:700,marginBottom:"4px"}}>🇮🇳 Indian Assets</h3>
          <p style={{color:"var(--text3)",fontSize:"13px",marginBottom:"20px"}}>These determine FBAR, FATCA, and foreign reporting requirements. Skip if none.</p>
          <div style={{display:"grid",gridTemplateColumns:"repeat(auto-fill,minmax(200px,1fr))",gap:"8px"}} className="grid-3">
            {INDIAN_ASSETS.map(a=>{const sel=(profile.indianAssets||[]).includes(a.id);return(
              <Card key={a.id} onClick={()=>tog("indianAssets",a.id)} style={{padding:"14px",border:sel?"1.5px solid var(--green)":"1px solid var(--border)",background:sel?"var(--green-bg)":"var(--surface)"}}>
                <div style={{display:"flex",alignItems:"center",gap:"8px"}}>
                  <span style={{fontSize:"18px"}}>{a.icon}</span>
                  <span style={{fontWeight:500,fontSize:"13px",color:sel?"var(--green)":"var(--text)"}}>{a.label}</span>
                  {sel&&<span style={{marginLeft:"auto",color:"var(--green)"}}>✓</span>}
                </div>
              </Card>
            )})}
          </div>
        </div>
      )}

      {step===4&&(
        <div className="aFade">
          <h3 style={{fontSize:"20px",fontWeight:700,marginBottom:"4px"}}>📋 Filing Details</h3>
          <p style={{color:"var(--text3)",fontSize:"13px",marginBottom:"20px"}}>Filing status, state, and dependents.</p>
          <div style={{display:"flex",flexDirection:"column",gap:"20px"}}>
            <div>
              <label style={{fontSize:"12px",fontWeight:600,color:"var(--text2)",display:"block",marginBottom:"8px"}}>Filing Status</label>
              <div style={{display:"flex",flexWrap:"wrap",gap:"6px"}}>
                {FILING_STATUSES.map(f=><Chip key={f.id} label={f.label} selected={profile.filingStatus===f.id} onClick={()=>up("filingStatus",f.id)}/>)}
              </div>
            </div>
            <div>
              <label style={{fontSize:"12px",fontWeight:600,color:"var(--text2)",display:"block",marginBottom:"8px"}}>State of Residence</label>
              <select value={profile.state||""} onChange={e=>up("state",e.target.value)} style={{width:"100%",maxWidth:"320px",padding:"10px 14px",borderRadius:"var(--r)",border:"1px solid var(--border)",background:"var(--bg3)",color:"var(--text)",fontSize:"13px",fontFamily:"'Inter',sans-serif",outline:"none"}}>
                <option value="">Select state...</option>
                {US_STATES.map(s=><option key={s.id} value={s.id}>{s.label} — {s.rate}</option>)}
              </select>
              {profile.state&&(()=>{const st=US_STATES.find(s=>s.id===profile.state);return st?.tax==="none"?(
                <div style={{marginTop:"8px",padding:"8px 12px",borderRadius:"var(--r)",background:"var(--green-bg)",border:"1px solid var(--green-border)",fontSize:"11px",color:"var(--green)"}}>✅ {st.label} has no state income tax{st.id==="WA"?" (but 7% on capital gains over $270K)":""}. One less return to file!</div>
              ):st?.tax==="high"?(
                <div style={{marginTop:"8px",padding:"8px 12px",borderRadius:"var(--r)",background:"var(--red-bg)",border:"1px solid var(--red-border)",fontSize:"11px",color:"var(--red)"}}>⚠️ {st.label} is a high-tax state ({st.rate}). SALT deduction capped at $10K hurts here. State return required.</div>
              ):null})()}
            </div>
            <div>
              <label style={{fontSize:"12px",fontWeight:600,color:"var(--text2)",display:"block",marginBottom:"8px"}}>Dependents</label>
              <div style={{display:"flex",flexWrap:"wrap",gap:"6px"}}>
                {["None","1 child","2 children","3+ children","Dependent parent"].map(d=>(
                  <Chip key={d} label={d} selected={(profile.dependents||[]).includes(d)} onClick={()=>tog("dependents",d)}/>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}

      {step===5&&(
        <div className="aFade">
          <h3 style={{fontSize:"20px",fontWeight:700,marginBottom:"4px"}}>💵 Financial Details</h3>
          <p style={{color:"var(--text3)",fontSize:"13px",marginBottom:"20px"}}>Actual numbers help our calculators give you precise guidance.</p>
          <div style={{display:"grid",gridTemplateColumns:"repeat(auto-fill,minmax(280px,1fr))",gap:"16px"}} className="grid-2">
            {[
              {key:"salary",label:"Annual US Salary (W-2 gross)",placeholder:"e.g. 185000",prefix:"$"},
              {key:"esopValue",label:"ESOP/RSU value vested this year",placeholder:"e.g. 50000",prefix:"$"},
              {key:"rentalIncomeINR",label:"Annual Indian rental income",placeholder:"e.g. 600000",prefix:"₹"},
              {key:"indianAccountsUSD",label:"Peak aggregate Indian account balance",placeholder:"e.g. 45000",prefix:"$"},
            ].map(f=>(
              <div key={f.key}>
                <label style={{fontSize:"12px",fontWeight:600,color:"var(--text2)",display:"block",marginBottom:"6px"}}>{f.label}</label>
                <div style={{position:"relative"}}>
                  <span style={{position:"absolute",left:"12px",top:"50%",transform:"translateY(-50%)",color:"var(--text3)",fontSize:"14px",fontWeight:600}}>{f.prefix}</span>
                  <input type="text" placeholder={f.placeholder} value={profile[f.key]||""} onChange={e=>{const v=e.target.value.replace(/[^0-9]/g,"");up(f.key,v)}}
                    style={{width:"100%",padding:"10px 14px 10px 28px",borderRadius:"var(--r)",border:"1px solid var(--border)",background:"var(--bg3)",color:"var(--text)",fontSize:"14px",fontFamily:"'JetBrains Mono',monospace",outline:"none"}}
                    onFocus={e=>e.target.style.borderColor="var(--green)"} onBlur={e=>e.target.style.borderColor="var(--border)"}/>
                </div>
              </div>
            ))}
          </div>
          <p style={{fontSize:"11px",color:"var(--text3)",marginTop:"12px"}}>All fields optional. More data = more precise guidance. Nothing is stored.</p>
        </div>
      )}

      {step===6&&(
        <div className="aFade">
          <h3 style={{fontSize:"20px",fontWeight:700,marginBottom:"4px"}}>✅ Review Your Profile</h3>
          <p style={{color:"var(--text3)",fontSize:"13px",marginBottom:"20px"}}>Verify everything. You can edit anytime from the sidebar.</p>
          <Card style={{padding:"20px"}}>
            {[
              {l:"Visa",v:VISA_TYPES.find(v=>v.id===profile.visa)?.label},
              {l:"Years in US",v:profile.yearsInUS},
              {l:"Filing Status",v:FILING_STATUSES.find(f=>f.id===profile.filingStatus)?.label},
              {l:"State",v:US_STATES.find(s=>s.id===profile.state)?.label},
              {l:"Salary",v:profile.salary?`$${parseInt(profile.salary).toLocaleString()}`:"—"},
              {l:"Income Sources",v:(profile.incomeSources||[]).map(s=>INCOME_SOURCES.find(i=>i.id===s)?.label).join(", ")},
              {l:"Indian Assets",v:(profile.indianAssets||[]).map(a=>INDIAN_ASSETS.find(i=>i.id===a)?.label).join(", ")||"None"},
              {l:"Dependents",v:(profile.dependents||[]).join(", ")||"None"},
            ].map(({l,v})=>(
              <div key={l} style={{display:"flex",justifyContent:"space-between",padding:"10px 0",borderBottom:"1px solid var(--border)"}}>
                <span style={{fontSize:"13px",color:"var(--text3)"}}>{l}</span>
                <span style={{fontSize:"13px",fontWeight:600,color:"var(--text)",textAlign:"right",maxWidth:"55%"}}>{v||"—"}</span>
              </div>
            ))}
          </Card>
          <Disclaimer/>
        </div>
      )}

      <div style={{display:"flex",justifyContent:"space-between",marginTop:"28px",paddingTop:"16px",borderTop:"1px solid var(--border)"}}>
        <Btn v="ghost" onClick={()=>setStep(s=>s-1)} disabled={step===1} icon="←">Back</Btn>
        {step<STEPS?<Btn onClick={()=>setStep(s=>s+1)} disabled={!canNext()}>Continue →</Btn>:<Btn v="gold" onClick={onComplete} icon="🚀" sz="lg">Generate My Tax Map</Btn>}
      </div>
    </div>
  );
};

// ═══════════════════════════════════════════
// MODULE 2: TAX MAP
// ═══════════════════════════════════════════

const TaxMap = ({profile,openChat}) => {
  const [expanded,setExpanded] = useState(null);
  const allTriggers = [...(profile.incomeSources||[]),...(profile.indianAssets||[])];
  if(profile.visa==="f1_opt"&&(profile.yearsInUS==="< 1 year"||profile.yearsInUS==="1-2 years"||profile.yearsInUS==="3-5 years"))allTriggers.push("_nonresident");

  const forms = Object.entries(TAX_FORMS_DB).filter(([k,f])=>f.always||(f.triggers&&f.triggers.some(t=>allTriggers.includes(t)))).map(([k,f])=>({...f,key:k})).sort((a,b)=>a.priority-b.priority);

  const cats = {core:{label:"Core",icon:"📄",color:"var(--blue)"},income:{label:"Income Reporting",icon:"💰",color:"var(--green)"},cross_border:{label:"Cross-Border / Foreign",icon:"🌍",color:"var(--gold)"}};

  return (
    <div className="aUp">
      <div style={{marginBottom:"28px"}}>
        <h2 style={{fontSize:"24px",fontWeight:800,letterSpacing:"-.5px"}}>Your Tax Map</h2>
        <p style={{color:"var(--text3)",fontSize:"13px",marginTop:"4px"}}>Based on your profile: <span style={{color:"var(--green)",fontWeight:600}}>{forms.length} forms/schedules</span> required.</p>
      </div>
      {Object.entries(cats).map(([ck,c])=>{
        const cf=forms.filter(f=>f.cat===ck);if(!cf.length)return null;
        return(
          <div key={ck} style={{marginBottom:"24px"}}>
            <div style={{display:"flex",alignItems:"center",gap:"8px",marginBottom:"10px"}}>
              <span>{c.icon}</span>
              <span style={{fontSize:"13px",fontWeight:700,color:c.color,textTransform:"uppercase",letterSpacing:".05em"}}>{c.label}</span>
              <Badge color={c.color} bg={c.color.replace(")",",0.1)").replace("var(","rgba(")} border="transparent">{cf.length}</Badge>
            </div>
            <div style={{display:"flex",flexDirection:"column",gap:"6px"}}>
              {cf.map(f=>(
                <div key={f.key} onClick={()=>setExpanded(expanded===f.key?null:f.key)}
                  style={{padding:"14px 18px",borderRadius:"var(--r)",border:`1px solid ${expanded===f.key?"var(--border2)":"var(--border)"}`,background:expanded===f.key?"var(--surface2)":"var(--surface)",cursor:"pointer",transition:"all .15s",borderLeft:`3px solid ${c.color}`}}>
                  <div style={{display:"flex",justifyContent:"space-between",alignItems:"center"}}>
                    <div style={{display:"flex",alignItems:"center",gap:"8px"}}>
                      <span style={{fontWeight:700,fontSize:"14px",fontFamily:"'JetBrains Mono',monospace",color:c.color}}>{f.name}</span>
                      <span style={{color:"var(--text3)",fontSize:"12px"}}>{f.title}</span>
                    </div>
                    <span style={{fontSize:"14px",color:"var(--text3)",transition:"transform .2s",transform:expanded===f.key?"rotate(180deg)":"none"}}>▾</span>
                  </div>
                  {expanded===f.key&&(
                    <div className="aFade" style={{marginTop:"12px",paddingTop:"12px",borderTop:"1px solid var(--border)"}}>
                      <p style={{fontSize:"13px",lineHeight:1.7,color:"var(--text2)"}}>{f.desc}</p>
                      {f.cat==="cross_border"&&<div style={{marginTop:"10px",padding:"8px 12px",borderRadius:"var(--r)",background:"var(--red-bg)",border:"1px solid var(--red-border)",fontSize:"11px",color:"var(--red)"}}>⚠️ Missing this form can result in severe penalties. Do not skip.</div>}
                    </div>
                  )}
                </div>
              ))}
            </div>
          </div>
        );
      })}
      <Card style={{background:"var(--green-bg)",border:"1px solid var(--green-border)",display:"flex",justifyContent:"space-between",alignItems:"center",flexWrap:"wrap",gap:"12px"}}>
        <div><div style={{fontWeight:700,fontSize:"14px",color:"var(--green)"}}>🤖 Questions about any form?</div><div style={{fontSize:"12px",color:"var(--text3)"}}>Get plain-English explanations from AI</div></div>
        <Btn onClick={()=>openChat("general")} v="secondary" sz="sm" icon="💬">Ask AI</Btn>
      </Card>
    </div>
  );
};

// ═══════════════════════════════════════════
// MODULE 3: SCENARIOS
// ═══════════════════════════════════════════

const Scenarios = ({profile,openChat}) => {
  const allT = [...(profile.incomeSources||[]),...(profile.indianAssets||[])];
  const relevant = SCENARIO_MODULES.filter(m=>m.triggers.some(t=>allT.includes(t)));
  const other = SCENARIO_MODULES.filter(m=>!relevant.includes(m));

  const renderMod = (m,faded=false) => (
    <Card key={m.id} style={{padding:"0",overflow:"hidden",opacity:faded?.6:1}}>
      <div style={{height:"4px",background:m.gradient}}/>
      <div style={{padding:"20px"}}>
        <div style={{display:"flex",alignItems:"center",gap:"10px",marginBottom:"8px"}}>
          <span style={{fontSize:"24px"}}>{m.icon}</span>
          <h3 style={{fontWeight:700,fontSize:"15px"}}>{m.title}</h3>
        </div>
        <p style={{fontSize:"12px",color:"var(--text3)",lineHeight:1.6,marginBottom:"12px"}}>{m.summary}</p>
        <div style={{marginBottom:"14px"}}>
          {m.topics.slice(0,3).map((t,i)=><div key={i} style={{fontSize:"11px",color:"var(--text2)",padding:"2px 0",display:"flex",gap:"6px"}}><span style={{color:"var(--green)"}}>→</span>{t}</div>)}
          {m.topics.length>3&&<div style={{fontSize:"11px",color:"var(--text3)",marginTop:"2px"}}>+{m.topics.length-3} more</div>}
        </div>
        <Btn onClick={()=>openChat(m.id)} v="secondary" sz="sm" icon="🤖" full>Start AI Deep-Dive</Btn>
      </div>
    </Card>
  );

  return (
    <div className="aUp">
      <div style={{marginBottom:"28px"}}>
        <h2 style={{fontSize:"24px",fontWeight:800,letterSpacing:"-.5px"}}>Deep-Dive Scenarios</h2>
        <p style={{color:"var(--text3)",fontSize:"13px",marginTop:"4px"}}>AI-powered walkthroughs with suggested questions for your specific situations.</p>
      </div>
      {relevant.length>0&&<>
        <Badge>Relevant to you</Badge>
        <div style={{display:"grid",gridTemplateColumns:"repeat(auto-fill,minmax(300px,1fr))",gap:"12px",marginTop:"12px",marginBottom:"28px"}} className="grid-2">{relevant.map(m=>renderMod(m))}</div>
      </>}
      {other.length>0&&<>
        <div style={{fontSize:"12px",color:"var(--text3)",marginBottom:"12px"}}>Other modules (not in your profile)</div>
        <div style={{display:"grid",gridTemplateColumns:"repeat(auto-fill,minmax(300px,1fr))",gap:"12px"}} className="grid-2">{other.map(m=>renderMod(m,true))}</div>
      </>}
    </div>
  );
};

// ═══════════════════════════════════════════
// MODULE 4: CHECKLIST
// ═══════════════════════════════════════════

const Checklist = ({profile}) => {
  const [checked,setChecked] = useState({});
  const items = useMemo(()=>CHECKLIST_ITEMS(profile),[profile]);
  const toggle = id => setChecked(p=>({...p,[id]:!p[id]}));
  const done = Object.values(checked).filter(Boolean).length;
  const priorityLabels = {1:"HIGH PRIORITY",2:"MEDIUM",3:"WHEN AVAILABLE"};
  const priorityColors = {1:"var(--red)",2:"var(--gold)",3:"var(--text3)"};

  return (
    <div className="aUp">
      <div style={{marginBottom:"28px"}}>
        <h2 style={{fontSize:"24px",fontWeight:800,letterSpacing:"-.5px"}}>Document Checklist</h2>
        <p style={{color:"var(--text3)",fontSize:"13px",marginTop:"4px"}}>Gather these <strong style={{color:"var(--green)"}}>{items.length} documents</strong> before you start filing. Sorted by priority.</p>
      </div>
      <Card style={{padding:"16px 20px",marginBottom:"20px",background:"var(--green-bg)",border:"1px solid var(--green-border)"}}>
        <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",marginBottom:"8px"}}>
          <span style={{fontWeight:600,fontSize:"13px",color:"var(--green)"}}>📋 Progress</span>
          <span style={{fontWeight:700,fontSize:"14px",color:"var(--green)",fontFamily:"'JetBrains Mono',monospace"}}>{done}/{items.length}</span>
        </div>
        <Progress value={done} max={items.length}/>
      </Card>
      {[1,2,3].map(pri=>{const pitems=items.filter(i=>i.priority===pri);if(!pitems.length)return null;return(
        <div key={pri} style={{marginBottom:"20px"}}>
          <div style={{fontSize:"10px",fontWeight:700,color:priorityColors[pri],letterSpacing:".08em",marginBottom:"8px",textTransform:"uppercase"}}>{priorityLabels[pri]}</div>
          <div style={{display:"flex",flexDirection:"column",gap:"4px"}}>
            {pitems.map(item=>(
              <div key={item.id} onClick={()=>toggle(item.id)} style={{display:"flex",alignItems:"center",gap:"12px",padding:"12px 14px",borderRadius:"var(--r)",cursor:"pointer",background:checked[item.id]?"var(--green-bg)":"var(--surface)",border:`1px solid ${checked[item.id]?"var(--green-border)":"var(--border)"}`,transition:"all .15s",opacity:checked[item.id]?.65:1}}>
                <div style={{width:"18px",height:"18px",borderRadius:"5px",flexShrink:0,border:checked[item.id]?"none":"2px solid var(--border2)",background:checked[item.id]?"var(--green)":"transparent",display:"flex",alignItems:"center",justifyContent:"center",color:"#000",fontSize:"11px",fontWeight:800,transition:"all .15s"}}>{checked[item.id]&&"✓"}</div>
                <div style={{flex:1}}>
                  <div style={{fontWeight:600,fontSize:"13px",textDecoration:checked[item.id]?"line-through":"none",color:checked[item.id]?"var(--text3)":"var(--text)"}}>{item.label}</div>
                  <div style={{fontSize:"11px",color:"var(--text3)",marginTop:"1px"}}>{item.source}</div>
                </div>
                {item.url&&<a href={item.url} target="_blank" rel="noopener" onClick={e=>e.stopPropagation()} style={{fontSize:"11px",color:"var(--blue)",textDecoration:"none",flexShrink:0}}>Link ↗</a>}
              </div>
            ))}
          </div>
        </div>
      )})}
    </div>
  );
};

// ═══════════════════════════════════════════
// MODULE 5: DECISION ADVISOR (ENHANCED)
// ═══════════════════════════════════════════

const Decisions = ({profile,openChat}) => {
  const [active,setActive] = useState(null);
  const [inputs,setInputs] = useState({});

  const calcs = [
    { id:"spt",title:"Substantial Presence Test",icon:"🛂",desc:"Am I a Resident Alien for tax purposes?",
      fields:[{k:"days_current",l:"Days in US in 2025",ph:"e.g. 330"},{k:"days_1",l:"Days in US in 2024",ph:"e.g. 350"},{k:"days_2",l:"Days in US in 2023",ph:"e.g. 340"}],
      calc:inp=>{const d0=parseInt(inp.days_current)||0,d1=parseInt(inp.days_1)||0,d2=parseInt(inp.days_2)||0;const total=d0+(d1/3)+(d2/6);const pass=d0>=31&&total>=183;return{result:pass?"✅ RESIDENT ALIEN":"❌ NONRESIDENT ALIEN",formula:`${d0} + ${Math.round(d1/3)} (1/3 of ${d1}) + ${Math.round(d2/6)} (1/6 of ${d2}) = ${Math.round(total)} days`,threshold:"Need ≥ 183 and ≥ 31 current year",note:pass?"You meet the Substantial Presence Test. File Form 1040 as a Resident Alien. You're taxed on worldwide income.":"You do NOT meet the SPT. You may file 1040-NR as a Nonresident Alien (taxed only on US-source income). However, if you got a Green Card at any point, you're automatically resident.",danger:!pass};}},
    { id:"rsu_tax",title:"RSU/Stock Sale Tax Calculator",icon:"📈",desc:"If I sell shares today, what's my total tax?",
      fields:[{k:"shares",l:"Shares to sell",ph:"e.g. 500"},{k:"sale_price",l:"Sale price per share ($)",ph:"e.g. 180"},{k:"cost_basis",l:"Cost basis per share ($)",ph:"e.g. 120"},{k:"held_over_year",l:"Held > 1 year? (yes/no)",ph:"yes or no"}],
      calc:inp=>{const sh=parseInt(inp.shares)||0,sp=parseFloat(inp.sale_price)||0,cb=parseFloat(inp.cost_basis)||0;const gain=(sp-cb)*sh;const ltcg=(inp.held_over_year||"").toLowerCase()==="yes";const fedRate=ltcg?.15:.32;const niit=parseInt(profile.salary||0)>200000?.038:0;const stObj=US_STATES.find(s=>s.id===profile.state);const stRate=stObj?.tax==="none"?0:stObj?.tax==="high"?.09:stObj?.tax==="mid"?.05:.04;const fed=gain*fedRate;const ni=gain*niit;const st=gain*stRate;const total=fed+ni+st;return{proceeds:`$${(sp*sh).toLocaleString()}`,cost_basis_total:`$${(cb*sh).toLocaleString()}`,gain:`$${gain.toLocaleString()}`,type:ltcg?"Long-term Capital Gain (15%)":"Short-term / Ordinary (est. 32%)",federal_tax:`$${Math.round(fed).toLocaleString()}`,niit_tax:niit?`$${Math.round(ni).toLocaleString()}`:"$0 (below threshold)",state_tax:`$${Math.round(st).toLocaleString()} (${profile.state||"est."})`,total_estimated_tax:`$${Math.round(total).toLocaleString()}`,net_after_tax:`$${Math.round(sp*sh-total).toLocaleString()}`,note:`Estimated total tax on this sale: $${Math.round(total).toLocaleString()}. ${ltcg?"LTCG rate applied.":"Held < 1 year = taxed as ordinary income."} ${niit?"NIIT (3.8%) applies — income above $200K.":""}`};}},
    { id:"fbar",title:"FBAR Threshold Check",icon:"🏦",desc:"Do I need to file FBAR?",
      fields:[{k:"a1",l:"Account 1 peak balance ($)",ph:"e.g. 5000"},{k:"a2",l:"Account 2 peak balance ($)",ph:"e.g. 3000"},{k:"a3",l:"Account 3 peak balance ($)",ph:"e.g. 4000"},{k:"a4",l:"Other accounts total ($)",ph:"e.g. 0"}],
      calc:inp=>{const t=[inp.a1,inp.a2,inp.a3,inp.a4].reduce((s,v)=>s+(parseFloat(v)||0),0);const req=t>10000;return{aggregate_peak:`$${t.toLocaleString()}`,threshold:"$10,000",result:req?"🚨 YES — FBAR REQUIRED":"✅ Below threshold — no FBAR needed",note:req?`File FinCEN 114 at bsaefiling.fincen.treas.gov by April 15 (auto-extended to Oct 15). Non-filing penalty: $10,000+ per account.`:`Below $10K aggregate. But remember: this is the peak on ANY single day. Check every month's statement.`,danger:req};}},
    { id:"inr_convert",title:"INR → USD Converter",icon:"💱",desc:"Convert Indian income to USD for reporting",
      fields:[{k:"amount_inr",l:"Amount in INR (₹)",ph:"e.g. 600000"},{k:"rate",l:"Exchange rate (₹ per $1) — use 83.5 for 2025 est.",ph:"83.5"}],
      calc:inp=>{const inr=parseFloat(inp.amount_inr)||0;const rate=parseFloat(inp.rate)||83.5;const usd=inr/rate;return{inr_amount:`₹${inr.toLocaleString()}`,exchange_rate:`₹${rate} per $1`,usd_equivalent:`$${usd.toFixed(2).replace(/\B(?=(\d{3})+(?!\d))/g,",")}`,note:`Use IRS annual average rate or RBI reference rate for the tax year. For 2025, ₹83-84/$ is the approximate range. Check treasury.gov for official rates.`};}},
    { id:"std_vs_item",title:"Standard vs Itemized",icon:"📊",desc:"Which deduction saves more?",
      fields:[{k:"salt",l:"SALT paid ($)",ph:"e.g. 10000"},{k:"mortgage",l:"Mortgage interest ($)",ph:"e.g. 12000"},{k:"charity",l:"Charitable ($)",ph:"e.g. 2000"},{k:"other_ded",l:"Other deductions ($)",ph:"e.g. 0"}],
      calc:inp=>{const std=FILING_STATUSES.find(f=>f.id===profile.filingStatus)?.std_deduction||15000;const salt=Math.min(parseFloat(inp.salt)||0,10000);const item=salt+(parseFloat(inp.mortgage)||0)+(parseFloat(inp.charity)||0)+(parseFloat(inp.other_ded)||0);const winner=item>std?"Itemize":"Standard";const diff=Math.abs(item-std);return{standard:`$${std.toLocaleString()}`,itemized:`$${Math.round(item).toLocaleString()}`,salt_after_cap:`$${salt.toLocaleString()} (capped at $10K)`,winner,savings:`$${Math.round(diff).toLocaleString()} ${winner==="Itemize"?"saved by itemizing":"saved with standard"}`,note:winner==="Standard"?`Standard deduction wins by $${Math.round(diff).toLocaleString()}. Less paperwork.`:`Itemizing saves $${Math.round(diff).toLocaleString()}. Keep receipts for everything.`};}},
  ];

  return (
    <div className="aUp">
      <div style={{marginBottom:"28px"}}>
        <h2 style={{fontSize:"24px",fontWeight:800,letterSpacing:"-.5px"}}>Decision Advisor</h2>
        <p style={{color:"var(--text3)",fontSize:"13px",marginTop:"4px"}}>Interactive calculators for real decisions. Plug in your numbers.</p>
      </div>
      <div style={{display:"grid",gridTemplateColumns:"repeat(auto-fill,minmax(200px,1fr))",gap:"10px",marginBottom:"24px"}} className="grid-3">
        {calcs.map(c=>(
          <Card key={c.id} onClick={()=>{setActive(active===c.id?null:c.id);setInputs({})}} style={{padding:"16px",border:active===c.id?"1.5px solid var(--green)":"1px solid var(--border)",background:active===c.id?"var(--green-bg)":"var(--surface)"}}>
            <span style={{fontSize:"24px"}}>{c.icon}</span>
            <div style={{fontWeight:700,fontSize:"14px",marginTop:"8px"}}>{c.title}</div>
            <div style={{fontSize:"11px",color:"var(--text3)",marginTop:"2px"}}>{c.desc}</div>
          </Card>
        ))}
      </div>
      {active&&(()=>{const c=calcs.find(x=>x.id===active);const res=Object.values(inputs).some(v=>v)?c.calc(inputs):null;return(
        <Card className="aFade" style={{padding:"24px"}}>
          <h3 style={{fontSize:"16px",fontWeight:700,marginBottom:"16px"}}>{c.icon} {c.title}</h3>
          <div style={{display:"grid",gridTemplateColumns:"repeat(auto-fill,minmax(200px,1fr))",gap:"12px",marginBottom:"16px"}} className="grid-2">
            {c.fields.map(f=>(
              <div key={f.k}>
                <label style={{fontSize:"11px",fontWeight:600,color:"var(--text3)",display:"block",marginBottom:"4px"}}>{f.l}</label>
                <input type="text" placeholder={f.ph} value={inputs[f.k]||""} onChange={e=>setInputs(p=>({...p,[f.k]:e.target.value}))}
                  style={{width:"100%",padding:"9px 12px",borderRadius:"var(--r)",border:"1px solid var(--border)",background:"var(--bg3)",color:"var(--text)",fontSize:"13px",fontFamily:"'JetBrains Mono',monospace",outline:"none"}}
                  onFocus={e=>e.target.style.borderColor="var(--green)"} onBlur={e=>e.target.style.borderColor="var(--border)"}/>
              </div>
            ))}
          </div>
          {res&&(
            <div className="aFade" style={{padding:"16px 20px",borderRadius:"var(--r2)",background:res.danger?"var(--red-bg)":"var(--green-bg)",border:`1px solid ${res.danger?"var(--red-border)":"var(--green-border)"}`}}>
              {res.result&&<div style={{fontWeight:800,fontSize:"16px",color:res.danger?"var(--red)":"var(--green)",marginBottom:"10px"}}>{res.result}</div>}
              {Object.entries(res).filter(([k])=>!["result","note","danger"].includes(k)).map(([k,v])=>(
                <div key={k} style={{display:"flex",justifyContent:"space-between",padding:"5px 0",fontSize:"13px",borderBottom:"1px solid rgba(255,255,255,0.05)"}}>
                  <span style={{color:"var(--text3)",textTransform:"capitalize"}}>{k.replace(/_/g," ")}</span>
                  <span style={{fontWeight:600,fontFamily:"'JetBrains Mono',monospace",fontSize:"12px"}}>{v}</span>
                </div>
              ))}
              {res.note&&<div style={{marginTop:"10px",fontSize:"12px",lineHeight:1.6,color:"var(--text2)"}}>💡 {res.note}</div>}
            </div>
          )}
          <div style={{marginTop:"14px"}}><Btn v="secondary" sz="sm" icon="🤖" onClick={()=>openChat(active==="rsu_tax"?"esop":"general")}>Ask AI for deeper analysis</Btn></div>
        </Card>
      );})()}
      <Disclaimer/>
    </div>
  );
};

// ═══════════════════════════════════════════
// MODULE 6: FILING RUNWAY
// ═══════════════════════════════════════════

const Filing = ({profile}) => {
  const [step,setStep] = useState(0);
  const s = FILING_STEPS[step];
  return (
    <div className="aUp">
      <div style={{marginBottom:"28px"}}>
        <h2 style={{fontSize:"24px",fontWeight:800,letterSpacing:"-.5px"}}>Filing Runway</h2>
        <p style={{color:"var(--text3)",fontSize:"13px",marginTop:"4px"}}>Follow this order for the smoothest filing experience.</p>
      </div>
      <div style={{display:"flex",gap:"20px",flexWrap:"wrap"}} className="filing-layout">
        <div style={{display:"flex",flexDirection:"column",gap:"3px",minWidth:"200px"}} className="filing-nav">
          {FILING_STEPS.map((fs,i)=>(
            <button key={fs.id} onClick={()=>setStep(i)} style={{display:"flex",alignItems:"center",gap:"10px",padding:"10px 14px",borderRadius:"var(--r)",border:"none",textAlign:"left",fontFamily:"'Inter',sans-serif",background:step===i?"var(--green)":"transparent",color:step===i?"#000":"var(--text2)",cursor:"pointer",transition:"all .15s",fontWeight:step===i?600:400,fontSize:"13px"}}>
              <span style={{fontSize:"16px"}}>{fs.icon}</span>
              <span>{fs.title}</span>
            </button>
          ))}
        </div>
        <div style={{flex:1,minWidth:"300px"}}>
          <Card className="aSlide" key={step} style={{padding:"24px"}}>
            <div style={{display:"flex",alignItems:"center",gap:"10px",marginBottom:"6px"}}>
              <span style={{fontSize:"28px"}}>{s.icon}</span>
              <div>
                <Badge color="var(--text2)" bg="var(--bg3)" border="var(--border)">Step {step+1} of {FILING_STEPS.length}</Badge>
                <h3 style={{fontSize:"20px",fontWeight:700,marginTop:"4px"}}>{s.title}</h3>
              </div>
            </div>
            <p style={{fontSize:"13px",color:"var(--text3)",lineHeight:1.7,marginBottom:"16px"}}>{s.desc}</p>
            <div style={{display:"flex",flexDirection:"column",gap:"6px"}}>
              {s.tips.map((t,i)=>(
                <div key={i} style={{display:"flex",gap:"8px",alignItems:"flex-start",padding:"10px 14px",borderRadius:"var(--r)",background:"var(--bg3)",fontSize:"12px",lineHeight:1.6,color:"var(--text2)"}}>
                  <span style={{color:"var(--green)",fontWeight:700,flexShrink:0}}>→</span>{t}
                </div>
              ))}
            </div>
            <div style={{display:"flex",justifyContent:"space-between",marginTop:"20px",paddingTop:"14px",borderTop:"1px solid var(--border)"}}>
              <Btn v="ghost" onClick={()=>setStep(s=>s-1)} disabled={step===0} icon="←">Prev</Btn>
              <Btn onClick={()=>setStep(s=>s+1)} disabled={step===FILING_STEPS.length-1}>Next →</Btn>
            </div>
          </Card>
        </div>
      </div>
    </div>
  );
};

// ═══════════════════════════════════════════
// COST SAVINGS
// ═══════════════════════════════════════════

const CostBanner = ({profile}) => {
  const all = [...(profile.incomeSources||[]),...(profile.indianAssets||[])];
  const cpa = all.reduce((s,i)=>s+(CPA_COSTS[i]||0),CPA_COSTS.base);
  return (
    <div style={{padding:"20px 24px",borderRadius:"var(--r2)",background:"linear-gradient(135deg,#0D3D20,#0A2E18)",border:"1px solid var(--green-border)",display:"flex",justifyContent:"space-between",alignItems:"center",flexWrap:"wrap",gap:"12px",marginBottom:"24px"}}>
      <div>
        <div style={{fontSize:"11px",color:"var(--text3)",fontWeight:500,textTransform:"uppercase",letterSpacing:".06em"}}>Estimated CPA cost for your profile</div>
        <div style={{display:"flex",alignItems:"baseline",gap:"8px",marginTop:"4px"}}>
          <span style={{fontSize:"32px",fontWeight:800,color:"var(--text)",fontFamily:"'JetBrains Mono',monospace",letterSpacing:"-2px",textDecoration:"line-through",opacity:.4}}>${cpa}</span>
          <span style={{fontSize:"32px",fontWeight:800,color:"var(--green)",fontFamily:"'JetBrains Mono',monospace",letterSpacing:"-2px"}}>$0</span>
        </div>
      </div>
      <div style={{padding:"12px 20px",background:"var(--green-bg)",borderRadius:"var(--r)",border:"1px solid var(--green-border)"}}>
        <div style={{fontSize:"11px",color:"var(--text3)"}}>You save</div>
        <div style={{fontSize:"24px",fontWeight:800,color:"var(--green)",fontFamily:"'JetBrains Mono',monospace"}}>${cpa}</div>
      </div>
    </div>
  );
};

// ═══════════════════════════════════════════
// MAIN APP
// ═══════════════════════════════════════════

const NAVS = [
  {id:"profile",label:"Profile",icon:"🛂"},
  {id:"taxmap",label:"Tax Map",icon:"🗺️"},
  {id:"scenarios",label:"Deep Dives",icon:"🔍"},
  {id:"checklist",label:"Checklist",icon:"📋"},
  {id:"decisions",label:"Decisions",icon:"⚖️"},
  {id:"filing",label:"Filing",icon:"🚀"},
];

export default function App() {
  const [view,setView] = useState("landing");
  const [profile,setProfile] = useState({});
  const [done,setDone] = useState(false);
  const [chatOpen,setChatOpen] = useState(false);
  const [chatMod,setChatMod] = useState("general");
  const [sidebarOpen,setSidebarOpen] = useState(false);

  const openChat = (id) => {setChatMod(id);setChatOpen(true)};
  const completeProfile = () => {setDone(true);setView("taxmap")};

  // LANDING
  if(view==="landing") return (
    <>
      <style>{CSS}</style>
      <div style={{minHeight:"100vh",background:"var(--bg)"}}>
        <div style={{background:"linear-gradient(180deg,#0D1117 0%,#0A0B0F 100%)",padding:"60px 24px 80px",textAlign:"center",position:"relative",overflow:"hidden"}}>
          <div style={{position:"absolute",top:"-200px",left:"50%",transform:"translateX(-50%)",width:"600px",height:"600px",borderRadius:"50%",background:"radial-gradient(circle,rgba(0,210,106,0.06) 0%,transparent 70%)"}}/>
          <div style={{maxWidth:"680px",margin:"0 auto",position:"relative"}}>
            <div style={{display:"inline-flex",alignItems:"center",gap:"6px",padding:"5px 14px",borderRadius:"100px",background:"rgba(255,255,255,0.05)",border:"1px solid rgba(255,255,255,0.08)",fontSize:"12px",color:"var(--text2)",marginBottom:"24px"}}>🇮🇳 Built for NRIs in the US 🇺🇸</div>
            <h1 style={{fontSize:"clamp(40px,7vw,64px)",fontWeight:800,lineHeight:1.1,letterSpacing:"-2px",marginBottom:"16px"}}>
              Tax<span style={{color:"var(--green)"}}>Jugaad</span>
            </h1>
            <p style={{fontSize:"clamp(16px,2.5vw,20px)",color:"var(--text2)",lineHeight:1.5,maxWidth:"520px",margin:"0 auto 8px"}}>6 hours → 45 minutes.<br/>Your cross-border tax filing, sorted.</p>
            <p style={{fontSize:"13px",color:"var(--text3)",marginBottom:"36px"}}>AI-powered guide for salary, ESOPs, Indian property, FBAR, PFIC & more.</p>
            <div style={{display:"flex",gap:"12px",justifyContent:"center",flexWrap:"wrap"}}>
              <Btn v="gold" sz="lg" icon="🚀" onClick={()=>setView("profile")}>Start My Tax Map</Btn>
              <Btn v="outline" sz="lg" icon="🤖" onClick={()=>openChat("general")}>Ask AI a Question</Btn>
            </div>
          </div>
        </div>

        <div style={{maxWidth:"920px",margin:"-36px auto 0",padding:"0 20px"}}>
          <div style={{display:"grid",gridTemplateColumns:"repeat(auto-fill,minmax(270px,1fr))",gap:"12px"}} className="grid-3">
            {[
              {icon:"🗺️",t:"Personalized Tax Map",d:"Every form you need — explained in plain English. No more guessing."},
              {icon:"🤖",t:"AI Deep-Dives",d:"Expert guidance on ESOPs, FBAR, PFIC, rental income — with suggested questions."},
              {icon:"🔒",t:"Zero Data Stored",d:"Nothing saved. Anywhere. Ever. All data lives in your browser session only."},
              {icon:"💰",t:"Save $500-2,000",d:"Stop paying CPA fees for common NRI scenarios. DIY with confidence."},
              {icon:"🛂",t:"Substantial Presence Test",d:"Determine your tax residency status with our built-in calculator."},
              {icon:"💱",t:"INR ↔ USD Converter",d:"Convert Indian income to USD with RBI reference rates. Built in."},
            ].map((f,i)=>(
              <Card key={i} style={{padding:"20px"}}>
                <span style={{fontSize:"24px"}}>{f.icon}</span>
                <div style={{fontWeight:700,fontSize:"14px",margin:"8px 0 4px"}}>{f.t}</div>
                <div style={{fontSize:"12px",color:"var(--text3)",lineHeight:1.5}}>{f.d}</div>
              </Card>
            ))}
          </div>
        </div>

        <div style={{maxWidth:"920px",margin:"48px auto",padding:"0 20px"}}>
          <h2 style={{fontSize:"22px",fontWeight:800,textAlign:"center",marginBottom:"20px",letterSpacing:"-.5px"}}>Built for profiles like yours</h2>
          <div style={{display:"grid",gridTemplateColumns:"repeat(auto-fill,minmax(270px,1fr))",gap:"12px"}} className="grid-3">
            {[
              {e:"👨‍💻",t:"H-1B Tech Pro",tags:["W-2","RSUs","NRO/NRE","FBAR"],d:"$150K+ salary, equity comp, Indian bank accounts"},
              {e:"🏠",t:"Property Owner",tags:["Rental","DTAA","Form 1116","TDS"],d:"Rental income from India, TDS credits, depreciation"},
              {e:"📊",t:"Indian Investor",tags:["PFIC","MF","FATCA","8621"],d:"Mutual funds, stocks, FDs — PFIC territory"},
            ].map((p,i)=>(
              <Card key={i} style={{padding:"20px"}}>
                <span style={{fontSize:"28px"}}>{p.e}</span>
                <div style={{fontWeight:700,fontSize:"15px",margin:"8px 0 6px"}}>{p.t}</div>
                <div style={{fontSize:"12px",color:"var(--text3)",marginBottom:"8px"}}>{p.d}</div>
                <div style={{display:"flex",flexWrap:"wrap",gap:"4px"}}>{p.tags.map(t=><Badge key={t}>{t}</Badge>)}</div>
              </Card>
            ))}
          </div>
        </div>

        <div style={{textAlign:"center",padding:"28px 20px",borderTop:"1px solid var(--border)"}}>
          <Disclaimer/>
          <p style={{fontSize:"12px",color:"var(--text3)",marginTop:"14px"}}>TaxJugaad © 2026 — Educational guidance for NRI tax filers. Not a tax preparation service.</p>
        </div>
        <AIChat moduleId={chatMod} profile={profile} isOpen={chatOpen} onClose={()=>setChatOpen(false)}/>
      </div>
    </>
  );

  // APP SHELL
  return (
    <>
      <style>{CSS}</style>
      {/* Mobile header */}
      <div className="mobile-header" style={{display:"none",position:"sticky",top:0,zIndex:200,padding:"12px 16px",background:"var(--surface)",borderBottom:"1px solid var(--border)",justifyContent:"space-between",alignItems:"center"}}>
        <div style={{fontWeight:800,fontSize:"18px"}}>Tax<span style={{color:"var(--green)"}}>Jugaad</span></div>
        <button onClick={()=>setSidebarOpen(!sidebarOpen)} style={{width:"36px",height:"36px",borderRadius:"8px",border:"1px solid var(--border)",background:"var(--surface)",color:"var(--text)",cursor:"pointer",fontSize:"18px",display:"flex",alignItems:"center",justifyContent:"center"}}>{sidebarOpen?"×":"☰"}</button>
      </div>

      <div style={{display:"flex",minHeight:"100vh",background:"var(--bg)"}}>
        {/* Sidebar */}
        <aside className={`sidebar ${sidebarOpen?"open":""}`} style={{width:"220px",background:"var(--surface)",borderRight:"1px solid var(--border)",display:"flex",flexDirection:"column",position:"sticky",top:0,height:"100vh",zIndex:150,flexShrink:0}}>
          <div onClick={()=>{setView("landing");setSidebarOpen(false)}} style={{padding:"18px 16px",borderBottom:"1px solid var(--border)",cursor:"pointer"}}>
            <div style={{fontWeight:800,fontSize:"20px"}}>Tax<span style={{color:"var(--green)"}}>Jugaad</span></div>
            <div style={{fontSize:"10px",color:"var(--text3)",marginTop:"2px",letterSpacing:".04em"}}>NRI TAX FILING GUIDE</div>
          </div>
          <nav style={{flex:1,padding:"8px",display:"flex",flexDirection:"column",gap:"2px"}}>
            {NAVS.map((n,i)=>{const act=view===n.id;const lock=!done&&i>0;return(
              <button key={n.id} onClick={()=>{if(n.id==="profile"||done){setView(n.id);setSidebarOpen(false)}}}
                style={{display:"flex",alignItems:"center",gap:"10px",padding:"10px 12px",borderRadius:"var(--r)",border:"none",cursor:lock?"not-allowed":"pointer",fontFamily:"'Inter',sans-serif",fontSize:"13px",fontWeight:act?600:400,background:act?"var(--green-bg)":"transparent",color:lock?"var(--text3)":act?"var(--green)":"var(--text2)",textAlign:"left",transition:"all .15s",opacity:lock?.4:1}}>
                <span style={{fontSize:"16px"}}>{n.icon}</span>{n.label}
                {lock&&<span style={{fontSize:"10px",marginLeft:"auto"}}>🔒</span>}
              </button>
            )})}
          </nav>
          <div style={{padding:"8px",borderTop:"1px solid var(--border)"}}>
            <Btn v="secondary" sz="sm" icon="🤖" full onClick={()=>openChat("general")}>Ask AI</Btn>
          </div>
          <div style={{padding:"10px 14px",borderTop:"1px solid var(--border)",fontSize:"10px",color:"var(--text3)",textAlign:"center"}}>🔒 Zero data stored</div>
        </aside>

        {/* Main */}
        <main style={{flex:1,padding:"28px",maxWidth:"920px",margin:"0 auto",width:"100%"}} className="main-content">
          {done&&view!=="profile"&&<CostBanner profile={profile}/>}
          {view==="profile"&&<ProfileIntake profile={profile} setProfile={setProfile} onComplete={completeProfile}/>}
          {view==="taxmap"&&done&&<TaxMap profile={profile} openChat={openChat}/>}
          {view==="scenarios"&&done&&<Scenarios profile={profile} openChat={openChat}/>}
          {view==="checklist"&&done&&<Checklist profile={profile}/>}
          {view==="decisions"&&done&&<Decisions profile={profile} openChat={openChat}/>}
          {view==="filing"&&done&&<Filing profile={profile}/>}
        </main>
      </div>
      <AIChat moduleId={chatMod} profile={profile} isOpen={chatOpen} onClose={()=>setChatOpen(false)}/>
    </>
  );
}
