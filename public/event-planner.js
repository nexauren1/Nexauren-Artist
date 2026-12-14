(() => {
"use strict";
const $=id=>document.getElementById(id);
const form=$("event-form"),feedback=$("event-feedback");
if(!form)return;
const inputs={title:$("event-title"),start:$("event-start"),end:$("event-end"),venue:$("event-venue"),city:$("event-city"),country:$("event-country"),description:$("event-description"),url:$("event-link")};
const state=()=>Object.fromEntries(Object.entries(inputs).map(([key,input])=>[key,input.value.trim()]));
const escIcs=value=>String(value||"").replace(/\\/g,"\\\\").replace(/\r?\n/g,"\\n").replace(/,/g,"\\,").replace(/;/g,"\\;");
const formatDate=value=>{const d=new Date(value);if(!value||Number.isNaN(d.getTime()))return "";return d.toLocaleString(undefined,{dateStyle:"medium",timeStyle:"short"});};
const toIcs=value=>new Date(value).toISOString().replace(/[-:]/g,"").replace(/\.\d{3}Z$/,"Z");
function validate(data){
 if(!data.title)throw new Error("Enter an event name.");
 if(!data.start||Number.isNaN(new Date(data.start).getTime()))throw new Error("Choose a valid start date and time.");
 if(data.end&&(!Number.isNaN(new Date(data.end).getTime())||new Date(data.end)<=new Date(data.start)))throw new Error("The end must be after the start.");
 if(data.url){let url;try{url=new URL(data.url);}catch{throw new Error("Enter a valid event link.");}if(url.protocol!=="https:"&&url.protocol!=="http:")throw new Error("Use a valid web link.");}
}
function endDate(data){return data.end?new Date(data.end):new Date(new Date(data.start).getTime()+3600000);}
function summaryText(data){return [data.title,formatDate(data.start)+(data.end?" – "+formatDate(data.end):""),[data.venue,data.city,data.country].filter(Boolean).join(", "),data.description,data.url].filter(Boolean).join("\n");}
function icsText(data){
 const now=toIcs(new Date().toISOString());
 return ["BEGIN:VCALENDAR","VERSION:2.0","PRODID:-//Nexauren Artist//Event Planner//EN","CALSCALE:GREGORIAN","METHOD:PUBLISH","BEGIN:VEVENT","UID:"+crypto.randomUUID()+"@nexaurenstory.com","DTSTAMP:"+now,"DTSTART:"+toIcs(data.start),"DTEND:"+toIcs(endDate(data).toISOString()),"SUMMARY:"+escIcs(data.title),"DESCRIPTION:"+escIcs(data.description),"LOCATION:"+escIcs([data.venue,data.city,data.country].filter(Boolean).join(", ")),data.url?"URL:"+escIcs(data.url):"","END:VEVENT","END:VCALENDAR"].filter(Boolean).join("\r\n")+"\r\n";
}
function downloadIcs(data){
 const blob=new Blob([icsText(data)],{type:"text/calendar;charset=utf-8"}),url=URL.createObjectURL(blob),link=document.createElement("a");
 link.href=url;link.download=(data.title.toLowerCase().normalize("NFKD").replace(/[^a-z0-9]+/g,"-").replace(/^-+|-+$/g,"")||"nexauren-event")+".ics";
 document.body.append(link);link.click();link.remove();setTimeout(()=>URL.revokeObjectURL(url),1200);
}
function updatePreview(){
 const d=state();
 $("preview-title").textContent=d.title||"Your event title";
 $("preview-date").textContent=d.start?formatDate(d.start)+(d.end?" – "+formatDate(d.end):" · 1 hour default"):"Choose a start date";
 $("preview-location").textContent=[d.venue,d.city,d.country].filter(Boolean).join(" · ")||"Venue · City · Country";
 $("preview-description").textContent=d.description||"Your event description will appear here.";
 const link=$("preview-link");
 if(d.url){try{const u=new URL(d.url);if(u.protocol==="https:"||u.protocol==="http:"){link.href=u.href;link.hidden=false;}else link.hidden=true;}catch{link.hidden=true;}}
 else link.hidden=true;
}
function notify(text){feedback.textContent=text;}
Object.values(inputs).forEach(input=>input.addEventListener("input",updatePreview));
form.addEventListener("submit",event=>{event.preventDefault();try{const data=state();validate(data);downloadIcs(data);notify("Calendar invitation created. Download the .ics file and share it with your guests.");}catch(error){notify(error.message||"Check the event details and try again.");}});
$("event-download").addEventListener("click",()=>{try{const data=state();validate(data);downloadIcs(data);notify("Calendar invitation downloaded.");}catch(error){notify(error.message||"Check the event details and try again.");}});
$("event-copy").addEventListener("click",async()=>{try{const data=state();validate(data);await navigator.clipboard.writeText(summaryText(data));notify("Event summary copied.");}catch(error){notify(error.name==="NotAllowedError"?"Clipboard access is unavailable in this browser.":error.message||"Could not copy the event summary.");}});
$("event-reset").addEventListener("click",()=>{setTimeout(()=>{updatePreview();notify("");},0);});
updatePreview();
})();