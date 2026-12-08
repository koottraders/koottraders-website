import { mkdir, writeFile } from "node:fs/promises";
import { dirname, resolve } from "node:path";
export const CURRENCIES = ["USD", "GBP", "CHF", "JPY", "CAD", "AUD"];
export const SOURCE_URL = "https://data-api.ecb.europa.eu/service/data/EXR/D.USD+GBP+CHF+JPY+CAD+AUD.EUR.SP00.A?lastNObservations=1&format=csvdata&detail=dataonly";
export const OUTPUT_PATH = resolve("public/data/ecb-reference-fx.json");
export function parseCsv(text) {
  const rows=[]; let row=[]; let field=""; let quoted=false;
  for(let i=0;i<text.length;i++){const ch=text[i];
    if(ch==='"'){if(quoted&&text[i+1]==='"'){field+='"';i++;}else quoted=!quoted;}
    else if(ch===","&&!quoted){row.push(field);field="";}
    else if((ch==="\n"||ch==="\r")&&!quoted){if(ch==="\r"&&text[i+1]==="\n")i++;row.push(field);if(row.some(v=>v.length))rows.push(row);row=[];field="";}
    else field+=ch;
  }
  if(field.length||row.length){row.push(field);rows.push(row);}
  if(rows.length<2)return [];
  const headers=rows[0].map(v=>v.trim());
  return rows.slice(1).map(values=>Object.fromEntries(headers.map((h,i)=>[h,(values[i]??"").trim()])));
}
export function buildSnapshot(csv, generatedAt=new Date().toISOString()) {
  const rows=parseCsv(csv); const observations=[];
  for(const currency of CURRENCIES){
    const found=rows.filter(r=>r.CURRENCY===currency&&r.CURRENCY_DENOM==="EUR")
      .map(r=>({currency,rate:Number(r.OBS_VALUE),date:r.TIME_PERIOD}))
      .filter(x=>Number.isFinite(x.rate)&&x.rate>0&&/^\d{4}-\d{2}-\d{2}$/.test(x.date))
      .sort((a,b)=>b.date.localeCompare(a.date))[0];
    if(found)observations.push(found);
  }
  const dates=[...new Set(observations.map(x=>x.date))];
  return {status:observations.length===0?"unavailable":observations.length===CURRENCIES.length?"available":"partial",
    source:"European Central Bank (ECB) Data Portal — SDMX",sourceUrl:SOURCE_URL,
    dataset:"EXR · daily reference exchange rates · spot · average",baseCurrency:"EUR",
    units:"Units of the quoted currency per 1 EUR",observationDate:dates.length===1?dates[0]:null,
    buildGeneratedAt:generatedAt,expectedCurrencies:CURRENCIES,
    missingCurrencies:CURRENCIES.filter(c=>!observations.some(x=>x.currency===c)),observations};
}
export async function writeUnavailableSnapshot(message="ECB source unavailable",generatedAt=new Date().toISOString()){
  const snapshot={status:"unavailable",source:"European Central Bank (ECB) Data Portal — SDMX",sourceUrl:SOURCE_URL,
    dataset:"EXR · daily reference exchange rates · spot · average",baseCurrency:"EUR",
    units:"Units of the quoted currency per 1 EUR",observationDate:null,buildGeneratedAt:generatedAt,
    expectedCurrencies:CURRENCIES,missingCurrencies:[...CURRENCIES],observations:[],availabilityMessage:message};
  await mkdir(dirname(OUTPUT_PATH),{recursive:true});await writeFile(OUTPUT_PATH,JSON.stringify(snapshot,null,2)+"\n");return snapshot;
}
export async function generateSnapshot(){
  const generatedAt=new Date().toISOString();
  await writeUnavailableSnapshot("ECB request has not completed",generatedAt);
  try{
    const response=await fetch(SOURCE_URL,{headers:{Accept:"text/csv"},signal:AbortSignal.timeout(12000)});
    if(!response.ok)throw new Error("ECB returned HTTP "+response.status);
    const snapshot=buildSnapshot(await response.text(),generatedAt);
    if(!snapshot.observations.length)throw new Error("ECB returned no valid reference observations");
    if(snapshot.status!=="available")snapshot.availabilityMessage="ECB returned an incomplete set of reference rates";
    await mkdir(dirname(OUTPUT_PATH),{recursive:true});await writeFile(OUTPUT_PATH,JSON.stringify(snapshot,null,2)+"\n");
    console.log("ECB reference snapshot: "+snapshot.status+" ("+snapshot.observations.length+"/"+CURRENCIES.length+" currencies)");
    return snapshot;
  }catch(error){const message=error instanceof Error?error.message:"Unknown ECB request error";
    console.warn("ECB reference snapshot unavailable: "+message);return writeUnavailableSnapshot(message,generatedAt);}
}
if(process.argv[1]&&import.meta.url.endsWith(process.argv[1]))await generateSnapshot();
