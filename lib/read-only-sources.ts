export type ReadOnlySource = {
  name: string;
  priority: number;
  status: "Public source · no key" | "Public source · account key may be required";
  purpose: string;
  access: string;
};

export const readOnlySources: ReadOnlySource[] = [
  {
    name: "ECB SDMX",
    priority: 1,
    status: "Public source · no key",
    purpose: "Reference FX rates, euro-area indicators, and official statistical series.",
    access: "Read-only public API",
  },
  {
    name: "Eurostat",
    priority: 2,
    status: "Public source · no key",
    purpose: "European macroeconomic, labour, inflation, trade, and national statistics.",
    access: "Read-only public API",
  },
  {
    name: "FRED",
    priority: 3,
    status: "Public source · no key",
    purpose: "Official U.S. economic and market reference series, including the S&P 500 daily close.",
    access: "Read-only public CSV download",
  },
];
