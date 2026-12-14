import fs from "node:fs";

const token=String(process.env.CLOUDFLARE_API_TOKEN||"").trim();
const account=String(process.env.CLOUDFLARE_ACCOUNT_ID||"").trim();
const missing=[];
if(!token)missing.push("CLOUDFLARE_API_TOKEN is missing");
if(!account)missing.push("CLOUDFLARE_ACCOUNT_ID is missing");
const config=JSON.parse(fs.readFileSync("wrangler.production.jsonc","utf8"));
if(config.name!=="artist")missing.push("Production Worker name must be artist");
if(config.routes?.[0]?.pattern!=="artist.nexaurenstory.com")missing.push("Production domain is not configured");
if(config.observability?.enabled!==true)missing.push("Runtime observability must be enabled");
if(missing.length){
  console.error("Production deployment could not start:");
  for(const item of missing)console.error(" - "+item);
  process.exit(1);
}
console.log("Production deployment checks passed.");
