import fs from "node:fs";

const databaseId=String(process.env.PRODUCTION_D1_DATABASE_ID||"").trim();
const firebaseApiKey=String(process.env.FIREBASE_WEB_API_KEY||"").trim();
const imagekitPrivateKey=String(process.env.IMAGEKIT_PRIVATE_KEY||"").trim();
const cloudflareToken=String(process.env.CLOUDFLARE_API_TOKEN||"").trim();
const cloudflareAccount=String(process.env.CLOUDFLARE_ACCOUNT_ID||"").trim();

const missing=[];
if(!/^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(databaseId))missing.push("PRODUCTION_D1_DATABASE_ID must be a valid D1 UUID");
if(!firebaseApiKey||firebaseApiKey.startsWith("REPLACE_"))missing.push("FIREBASE_WEB_API_KEY is missing");
if(!imagekitPrivateKey||imagekitPrivateKey.startsWith("REPLACE_"))missing.push("IMAGEKIT_PRIVATE_KEY is missing");
if(!cloudflareToken)missing.push("CLOUDFLARE_API_TOKEN is missing");
if(!cloudflareAccount)missing.push("CLOUDFLARE_ACCOUNT_ID is missing");

const firebaseConfig=fs.readFileSync("public/firebase-config.js","utf8");
for(const field of ["apiKey","authDomain","projectId","appId"]){
  const match=firebaseConfig.match(new RegExp(field+"\\s*:\\s*[\"']([^\"']+)[\"']"));
  if(!match||!match[1]||match[1].startsWith("REPLACE_"))missing.push("public/firebase-config.js: fill "+field);
}
if(missing.length){
  console.error("Production preflight failed:");
  for(const item of missing)console.error(" - "+item);
  process.exit(1);
}

const template=fs.readFileSync("wrangler.production.jsonc","utf8");
if(!template.includes("REPLACE_WITH_PRODUCTION_D1_DATABASE_ID"))throw new Error("Production D1 template placeholder not found.");
fs.writeFileSync("wrangler.production.jsonc",template.replace("REPLACE_WITH_PRODUCTION_D1_DATABASE_ID",databaseId));
console.log("Production preflight passed. Production D1 binding prepared; no credentials were written to the repository.");
