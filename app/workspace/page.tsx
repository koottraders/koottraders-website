import Link from "next/link";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { readOnlySources } from "../../lib/read-only-sources";

type EcbSnapshot={status:"available"|"partial"|"unavailable";source:string;sourceUrl:string;dataset:string;baseCurrency:string;units:string;observationDate:string|null;buildGeneratedAt:string|null;missingCurrencies:string[];observations:{currency:string;rate:number;date:string}[];availabilityMessage?:string};
type EurostatSnapshot={status:"available"|"partial"|"unavailable";source:string;sourceUrl:string;dataset:string;geography:string;coicop:string;unit:string;observationDate:string|null;observationLabel:string|null;value:number|null;observationStatus:string|null;buildGeneratedAt:string|null;availabilityMessage?:string};
const modules=[
{title:"Market data",detail:"Provider-backed market observations will appear here after source adapters and data-rights checks are implemented."},
{title:"Macro intelligence",detail:"ECB, Eurostat, and other public statistical sources remain read-only until data provenance is validated."},
{title:"Technical research",detail:"Structure and indicator tools are preview concepts; no live signals are generated."},
{title:"Portfolio & risk",detail:"Portfolio analytics require configured account data and validated risk contracts."},
{title:"AI research assistant",detail:"AI features are disabled until an authorized provider and secure server-side integration are configured."},
{title:"Broker connectivity",detail:"Broker connections and trade execution are disabled. This workspace cannot place orders."}];
function getSnapshot<T>(file:string):T{return JSON.parse(readFileSync(join(process.cwd(),"public","data",file),"utf8")) as T;}
function generatedAt(value:string|null){return value?new Date(value).toISOString().replace("T"," ").replace(".000Z"," UTC"):"Not generated";}
function stateLabel(status:"available"|"partial"|"unavailable"){return status==="available"?"Snapshot available":status==="partial"?"Partial snapshot":"Data unavailable";}
function price(value:number|null){return value===null?"—":value.toLocaleString("en-US",{minimumFractionDigits:2,maximumFractionDigits:2});}
export default function WorkspacePage(){
const snapshot=getSnapshot<EcbSnapshot>("ecb-reference-fx.json");
const eurostat=getSnapshot<EurostatSnapshot>("eurostat-hicp-ea20.json");
return <main className="workspace-preview">
<span className="section-kicker">KOOTTRADERS WORKSPACE</span><h1>Research workspace<br/><em>preview only.</em></h1>
<p>This page demonstrates the intended product structure. It is not a connected trading terminal. No live prices, authenticated accounts, AI responses, broker connections, CRM services, or trade execution are available here.</p>
<p><span className="status-disabled">READ-ONLY REFERENCE DATA · NO LIVE FEED</span></p>
<section className="provider-section" aria-labelledby="provider-sources"><div className="provider-heading"><div><small>Source registry</small><h2 id="provider-sources">Free, read-only research sources</h2></div><span className="status-disabled">No browser-side provider requests</span></div>
<div className="provider-grid">{readOnlySources.map(source=><article className="provider-tile" key={source.name}><small>Priority {source.priority}</small><h3>{source.name}</h3><p>{source.purpose}</p><span>{source.status}</span><small>{source.access}</small></article>)}</div></section>
<section className="ecb-snapshot" aria-labelledby="ecb-snapshot-title"><div className="ecb-snapshot-heading"><div><small>ECB SDMX · BUILD-TIME SNAPSHOT</small><h2 id="ecb-snapshot-title">Euro reference exchange rates</h2><p>Reference—not live. Daily ECB reference observations, expressed as units of each currency per 1 EUR.</p></div><span className={"ecb-state ecb-state-"+snapshot.status}>{stateLabel(snapshot.status)}</span></div>
{snapshot.observations.length>0?<div className="ecb-rate-grid">{snapshot.observations.map(item=><article className="ecb-rate" key={item.currency}><small>{item.currency} / EUR</small><strong>{item.rate.toLocaleString("en-US",{maximumFractionDigits:6})}</strong><span>Observation date: {item.date}</span></article>)}</div>:<div className="ecb-unavailable" role="status"><strong>ECB reference data is unavailable for this build.</strong><p>No exchange-rate values are being displayed. The site will retry the ECB request on the next build.</p>{snapshot.availabilityMessage?<small>{snapshot.availabilityMessage}</small>:null}</div>}
{snapshot.status==="partial"?<p className="ecb-warning">Some requested currencies were not returned: {snapshot.missingCurrencies.join(", ")}. Missing rates are intentionally omitted.</p>:null}
<dl className="ecb-provenance"><div><dt>Source</dt><dd>{snapshot.source}</dd></div><div><dt>Source URL</dt><dd><a href={snapshot.sourceUrl} target="_blank" rel="noreferrer">ECB SDMX request</a></dd></div><div><dt>Dataset</dt><dd>{snapshot.dataset}</dd></div><div><dt>Observation date</dt><dd>{snapshot.observationDate??(snapshot.observations.length?"Varies by currency; see each row":"Unavailable")}</dd></div><div><dt>Build generated</dt><dd>{generatedAt(snapshot.buildGeneratedAt)}</dd></div><div><dt>Units</dt><dd>{snapshot.units}</dd></div></dl>
<a className="ecb-source-link" href={snapshot.sourceUrl} target="_blank" rel="noreferrer">View official ECB SDMX request ↗</a>
<p className="ecb-disclaimer">These are dated statistical reference rates, not executable quotes, intraday prices, investment signals, or broker data. The static snapshot does not refresh in the browser.</p></section>
<section className="eurostat-snapshot" aria-labelledby="eurostat-snapshot-title"><div className="ecb-snapshot-heading"><div><small>EUROSTAT JSON-STAT · BUILD-TIME SNAPSHOT</small><h2 id="eurostat-snapshot-title">Euro area HICP annual average</h2><p>Read-only statistical reference for EA20, all-items HICP. Annual average index. This is a dated annual-average observation—not live data or a trading signal.</p></div><span className={"ecb-state ecb-state-"+eurostat.status}>{stateLabel(eurostat.status)}</span></div>
{eurostat.value!==null?<div className="eurostat-value"><small>HICP INDEX · {eurostat.observationDate}</small><strong>{eurostat.value.toLocaleString("en-US",{maximumFractionDigits:2})}</strong>{eurostat.observationStatus?<span>Eurostat observation flag: {eurostat.observationStatus}</span>:<span>Latest valid annual observation</span>}</div>:<div className="ecb-unavailable" role="status"><strong>Eurostat HICP data is unavailable for this build.</strong><p>No index value is being displayed. The build will retry the public Eurostat request next time.</p>{eurostat.availabilityMessage?<small>{eurostat.availabilityMessage}</small>:null}</div>}
<dl className="ecb-provenance"><div><dt>Source</dt><dd>{eurostat.source}</dd></div><div><dt>Source URL</dt><dd><a href={eurostat.sourceUrl} target="_blank" rel="noreferrer">Eurostat JSON-stat API request</a></dd></div><div><dt>Dataset</dt><dd>{eurostat.dataset}</dd></div><div><dt>Geography</dt><dd>{eurostat.geography}</dd></div><div><dt>COICOP</dt><dd>{eurostat.coicop}</dd></div><div><dt>Unit</dt><dd>{eurostat.unit}</dd></div><div><dt>Observation date</dt><dd>{eurostat.observationDate??"Unavailable"}</dd></div><div><dt>Build timestamp</dt><dd>{generatedAt(eurostat.buildGeneratedAt)}</dd></div></dl>
<a className="ecb-source-link" href={eurostat.sourceUrl} target="_blank" rel="noreferrer">View official Eurostat JSON-stat request ↗</a>
<p className="ecb-disclaimer">Eurostat HICP annual-average index data are statistical reference values, not a live inflation feed, a trading signal, or a forecast. The browser does not request Eurostat data; this snapshot changes only on a successful site build.</p></section>
<div className="workspace-grid">{modules.map(module=><article className="workspace-tile" key={module.title}><small>Module preview</small><h2>{module.title}</h2><p>{module.detail}</p><span className="status-disabled">Disabled</span></article>)}</div>
<p><Link href="/">← Back to KOOTTRADERS</Link></p></main>;
}
