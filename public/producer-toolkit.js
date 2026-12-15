(() => {
"use strict";
const $=id=>document.getElementById(id);
const clamp=(v,min,max)=>Math.min(max,Math.max(min,v));
const N=["C","C♯","D","D♯","E","F","F♯","G","G♯","A","A♯","B"];
const O={"C":0,"C♯":1,"D":2,"D♯":3,"E":4,"F":5,"F♯":6,"G":7,"G♯":8,"A":9,"A♯":10,"B":11};
const S={major:[0,2,4,5,7,9,11],minor:[0,2,3,5,7,8,10],"minor-pentatonic":[0,3,5,7,10],"major-pentatonic":[0,2,4,7,9],blues:[0,3,5,6,7,10],dorian:[0,2,3,5,7,9,10],mixolydian:[0,2,4,5,7,9,10]};
const note=(root,off)=>N[(root+off+120)%12];
const SCALE={major:"Major",minor:"Natural minor","minor-pentatonic":"Minor pentatonic","major-pentatonic":"Major pentatonic",blues:"Blues",dorian:"Dorian",mixolydian:"Mixolydian"};
const results=(el,rows)=>{if(el)el.innerHTML=rows.map(r=>'<div class="producer-result-row"><span>'+r[0]+'</span><strong>'+r[1]+'</strong></div>').join("");};
let taps=[],tapTimer;
$("tap-button")?.addEventListener("click",()=>{
 const now=performance.now();taps=taps.filter(t=>now-t<8000);if(taps.length&&now-taps[taps.length-1]>2200)taps=[];
 taps.push(now);if(taps.length>9)taps.shift();
 $("tap-count").textContent=taps.length+(taps.length===1?" tap":" taps");
 if(taps.length>=2){const a=taps.slice(1).map((t,i)=>t-taps[i]).sort((x,y)=>x-y);const med=a[Math.floor(a.length/2)];$("tap-bpm").textContent=String(Math.round(clamp(60000/med,20,300)));$("delay-bpm").value=$("tap-bpm").textContent;delay();}
 clearTimeout(tapTimer);tapTimer=setTimeout(()=>{taps=[];$("tap-count").textContent="Tap again to restart";},5000);
});
$("tap-reset")?.addEventListener("click",()=>{taps=[];clearTimeout(tapTimer);$("tap-bpm").textContent="—";$("tap-count").textContent="0 taps";});
function delay(){const bpm=clamp(Number($("delay-bpm").value)||120,20,300);$("delay-bpm").value=bpm;const q=60000/bpm;const rows=[["1/4 note",q],["Dotted 1/8",q*.75],["1/8 note",q/2],["1/8 triplet",q/3],["1/16 note",q/4],["1/16 triplet",q/6]];$("delay-results").innerHTML=rows.map(r=>'<div class="producer-result-row"><span>'+r[0]+'</span><strong>'+r[1].toFixed(1)+' <small>ms</small></strong></div>').join("");}
$("delay-bpm")?.addEventListener("input",delay);delay();
function fillRoot(id){$(id).innerHTML=N.map((n,i)=>'<option value="'+i+'">'+n+'</option>').join("");}
fillRoot("key-root");fillRoot("progression-key");$("key-root").value="0";$("progression-key").value="0";
const roman=["I","ii","iii","IV","V","vi","vii°"];
function scaleChords(root,scale){const iv=S[scale];if(iv.length!==7)return [];return iv.map((v,i)=>{const third=iv[(i+2)%7]+(i+2>=7?12:0),fifth=iv[(i+4)%7]+(i+4>=7?12:0);const td=third-v,fd=fifth-v;const quality=td===3?(fd===6?"dim":"min"):(fd===7?"":"aug");return {name:note(root,v)+(quality==="min"?"m":quality==="dim"?"°":quality==="aug"?"aug":""),degree:roman[i],notes:[note(root,v),note(root,third),note(root,fifth)]};});}
function updateKey(){const root=Number($("key-root").value),scale=$("key-scale").value,notes=S[scale].map(v=>note(root,v)),chords=scaleChords(root,scale);$("key-result").innerHTML='<div class="producer-note-chips">'+notes.map(n=>'<span class="producer-note-chip">'+n+'</span>').join("")+'</div>'+(chords.length?'<div class="producer-chord-list">'+chords.map(c=>'<div class="producer-chord"><b>'+c.name+'</b><small>'+c.degree+'</small></div>').join("")+'</div>':'')+'<p class="producer-harmony-caption">'+note(root,0)+' '+SCALE[scale]+' · '+notes.length+' notes. Diatonic triads are shown for seven-note scales.</p>';}
$("key-root")?.addEventListener("change",updateKey);$("key-scale")?.addEventListener("change",updateKey);updateKey();
const patterns={"1-5-6-4":[0,4,5,3],"6-4-1-5":[5,3,0,4],"1-4-5-1":[0,3,4,0],"2-5-1":[1,4,0],"1-6-2-5":[0,5,1,4],"1-3-4-4":[0,2,3,3]};
const qualities=["","m","m","","","m","°"], intervals=[0,2,4,5,7,9,11];
function progression(){const root=Number($("progression-key").value),degrees=patterns[$("progression-pattern").value];const chords=degrees.map(i=>{const name=note(root,intervals[i])+qualities[i],notes=[0,2,4].map(pos=>note(root,intervals[(i+pos)%7]+(i+pos>=7?12:0)));return {name,degree:roman[i],notes};});$("progression-result").innerHTML=chords.map(c=>'<div class="producer-progression-chord"><strong>'+c.name+'</strong><span>'+c.degree+' · '+c.notes.join("–")+'</span></div>').join("");$("progression-copy").dataset.copy=chords.map(c=>c.name).join(" – ");}
$("progression-key")?.addEventListener("change",progression);$("progression-pattern")?.addEventListener("change",progression);progression();
$("progression-copy")?.addEventListener("click",async()=>{try{await navigator.clipboard.writeText($("progression-copy").dataset.copy||"");$("progression-copy").textContent="Copied";}catch{$("progression-copy").textContent="Copy not available";}setTimeout(()=>$("progression-copy").textContent="Copy progression",1600);});
function pitch(){const s=clamp(Number($("pitch-semitones").value)||0,-48,48),r=Math.pow(2,s/12),c=s*100;results($("pitch-results"),[["Frequency ratio",r.toFixed(4)+"×"],["Pitch shift",(c>0?"+":"")+c+" cents"],["Playback speed",(r*100).toFixed(2)+"%"],["Octaves",(s/12).toFixed(2)]]);}
$("pitch-semitones")?.addEventListener("input",pitch);pitch();
function gain(){const db=clamp(Number($("gain-db").value)||0,-120,24),a=Math.pow(10,db/20),p=Math.pow(10,db/10);results($("gain-results"),[["Linear amplitude",a.toFixed(6)+"×"],["Power ratio",p.toFixed(6)+"×"],["Amplitude",(a*100).toFixed(2)+"%"],["Change",db===0?"No change":db>0?"Boost":"Attenuation"]]);}
$("gain-db")?.addEventListener("input",gain);gain();
const sizeFields=["size-hours","size-minutes","size-seconds","size-format","size-rate","size-depth","size-channels","size-bitrate","size-flac-ratio"];
const sizeCopyText={};
function formatFileSize(bytes){
 const mb=bytes/1000000,gb=bytes/1000000000;
 return gb>=1?gb.toFixed(2)+" GB":mb.toFixed(2)+" MB";
}
function formatDuration(totalSeconds){
 const total=Math.max(0,Math.round(totalSeconds));
 const hours=Math.floor(total/3600),minutes=Math.floor((total%3600)/60),seconds=total%60;
 return hours?String(hours).padStart(2,"0")+":"+String(minutes).padStart(2,"0")+":"+String(seconds).padStart(2,"0"):String(minutes).padStart(2,"0")+":"+String(seconds).padStart(2,"0");
}
function updateSizeVisibility(){
 const format=$("size-format")?.value||"wav";
 $("size-pcm-settings").hidden=format!=="wav";
 $("size-bitrate-settings").hidden=format!=="mp3"&&format!=="aac";
 $("size-flac-settings").hidden=format!=="flac";
}
function size(){
 const number=(id,fallback=0)=>{const value=Number($(id)?.value);return Number.isFinite(value)?value:fallback;};
 const hours=clamp(Math.round(number("size-hours")),0,23);
 const minutes=clamp(Math.round(number("size-minutes")),0,59);
 const seconds=clamp(Math.round(number("size-seconds")),0,59);
 $("size-hours").value=hours;$("size-minutes").value=minutes;$("size-seconds").value=seconds;
 const duration=hours*3600+minutes*60+seconds;
 const format=$("size-format").value;
 const sampleRate=number("size-rate",48000),bitDepth=number("size-depth",24),channels=number("size-channels",2);
 const wavBytes=duration*sampleRate*(bitDepth/8)*channels+44;
 const wavBitrate=sampleRate*bitDepth*channels/1000;
 let bytes=0,bitrate=0,detail="",note="",formatName="";
 if(format==="wav"){
   bytes=wavBytes;bitrate=wavBitrate;formatName="WAV PCM";
   detail=sampleRate.toLocaleString()+" Hz · "+bitDepth+"-bit · "+(channels===1?"Mono":"Stereo");
   note="Uncompressed PCM estimate. Actual WAV headers can vary slightly by encoder and metadata.";
 }else if(format==="mp3"||format==="aac"){
   const selectedBitrate=number("size-bitrate",128);
   bitrate=selectedBitrate;bytes=duration*selectedBitrate*1000/8;formatName=format.toUpperCase()+" · "+selectedBitrate+" kbps";
   detail="Bitrate-based estimate · "+(channels===1?"Mono":"Stereo");
   note="Estimated from the selected nominal bitrate. Variable-bitrate encoding, tags and container metadata can change the final file size.";
 }else{
   const ratio=clamp(number("size-flac-ratio",55),35,80)/100;
   bytes=wavBytes*ratio;bitrate=wavBitrate*ratio;formatName="FLAC · lossless";
   detail=Math.round(ratio*100)+"% of the WAV reference";
   note="FLAC is lossless, but its size depends on the audio content. This is an adjustable estimate, not an exact prediction.";
 }
 const mb=bytes/1000000,mib=bytes/1048576;
 const perMinute=duration>0?bytes/duration*60:0;
 const rows=[
   ["Duration",formatDuration(duration)],
   ["Average data rate",Math.round(bitrate).toLocaleString()+" kbps"],
   ["Per minute",formatFileSize(perMinute)],
   ["WAV PCM reference",formatFileSize(wavBytes)]
 ];
 if(format==="flac")rows.push(["Likely FLAC range",formatFileSize(wavBytes*.40)+" – "+formatFileSize(wavBytes*.70)]);
 $("size-result").textContent=formatFileSize(bytes);
 $("size-unit-result").textContent=mib.toFixed(2)+" MiB · "+mb.toFixed(2)+" MB · "+formatName;
 $("size-details").innerHTML=rows.map(r=>'<div class="producer-result-row"><span>'+r[0]+'</span><strong>'+r[1]+'</strong></div>').join("");
 $("size-note").textContent=note+(format==="wav"?" · "+detail: " · "+detail);
 sizeCopyText.value="Nexauren Audio File Size Estimate\nFormat: "+formatName+"\nDuration: "+formatDuration(duration)+"\nEstimated size: "+formatFileSize(bytes)+" ("+mib.toFixed(2)+" MiB)\nData rate: "+Math.round(bitrate)+" kbps\nWAV reference: "+formatFileSize(wavBytes)+"\n"+note;
}
let sizeEventTracked=false;
function onSizeChange(){size();if(!sizeEventTracked){window.NEXAUREN_ANALYTICS?.track?.("audio_size_estimate",{format:$("size-format").value});sizeEventTracked=true;}}
$("size-format")?.addEventListener("change",()=>{updateSizeVisibility();onSizeChange();});
sizeFields.forEach(id=>$(id)?.addEventListener("input",onSizeChange));
$("size-copy")?.addEventListener("click",async()=>{
 window.NEXAUREN_ANALYTICS?.track?.("audio_size_copy",{format:$("size-format").value});
 try{await navigator.clipboard.writeText(sizeCopyText.value||"");$("size-copy").textContent="Copied";}
 catch{$("size-copy").textContent="Copy unavailable";}
 setTimeout(()=>$("size-copy").textContent="Copy estimate",1600);
});
updateSizeVisibility();size();
let sections=[];
function arrangement(){const bpm=clamp(Number($("structure-bpm").value)||120,20,300),fmt=v=>{v=Math.round(v);return String(Math.floor(v/60)).padStart(2,"0")+":"+String(v%60).padStart(2,"0");};if(!sections.length){$("structure-list").innerHTML='<div class="producer-empty-state">Your arrangement will appear here.</div>';$("structure-total").textContent="00:00";return;}let elapsed=0;$("structure-list").innerHTML=sections.map((s,i)=>{const duration=s.bars*4*60/bpm,start=elapsed;elapsed+=duration;return '<div class="producer-section-row"><span>'+String(i+1).padStart(2,"0")+'</span><div><strong>'+s.name+'</strong><br><small>'+s.bars+' bars · '+fmt(duration)+'</small></div><small>'+fmt(start)+'–'+fmt(elapsed)+'</small><button type="button" data-remove-section="'+i+'" aria-label="Remove '+s.name+'">Remove</button></div>';}).join("");$("structure-total").textContent=fmt(elapsed);}
$("structure-add")?.addEventListener("click",()=>{if(sections.length>=40)return;sections.push({name:$("structure-section").value,bars:clamp(Math.round(Number($("structure-bars").value)||8),1,128)});arrangement();});
$("structure-list")?.addEventListener("click",e=>{const b=e.target.closest("[data-remove-section]");if(!b)return;sections.splice(Number(b.dataset.removeSection),1);arrangement();});
$("structure-clear")?.addEventListener("click",()=>{sections=[];arrangement();});
$("structure-bpm")?.addEventListener("input",arrangement);arrangement();
$("structure-copy")?.addEventListener("click",async()=>{const bpm=clamp(Number($("structure-bpm").value)||120,20,300),lines=sections.map((s,i)=>(i+1)+". "+s.name+" — "+s.bars+" bars");lines.push("Total: "+$("structure-total").textContent+" at "+bpm+" BPM");try{await navigator.clipboard.writeText(lines.join("\\n"));$("structure-copy").textContent="Copied";}catch{$("structure-copy").textContent="Copy not available";}setTimeout(()=>$("structure-copy").textContent="Copy arrangement",1600);});
let audioContext=null;
$("meter-file")?.addEventListener("change",()=>{$("meter-analyze").disabled=!$("meter-file").files?.[0];$("meter-results").innerHTML='<span class="producer-result-muted">Ready to analyze locally.</span>';});
$("meter-analyze")?.addEventListener("click",async()=>{const file=$("meter-file").files?.[0];if(!file)return;if(file.size>25*1024*1024){$("meter-results").textContent="Choose an audio file smaller than 25 MB.";return;}$("meter-analyze").disabled=true;$("meter-analyze").textContent="Analyzing…";try{const AC=window.AudioContext||window.webkitAudioContext;if(!AC)throw new Error("Audio analysis is not supported in this browser.");audioContext=audioContext||new AC();const buffer=await audioContext.decodeAudioData(await file.arrayBuffer());let peak=0,sum=0,dc=0,count=0;for(let ch=0;ch<buffer.numberOfChannels;ch++){const data=buffer.getChannelData(ch),stride=Math.max(1,Math.floor(data.length/2000000));for(let i=0;i<data.length;i+=stride){const v=data[i];peak=Math.max(peak,Math.abs(v));sum+=v*v;dc+=v;count++;}}const rms=Math.sqrt(sum/Math.max(1,count)),dcOffset=dc/Math.max(1,count),pdb=peak?20*Math.log10(peak):-Infinity,rdb=rms?20*Math.log10(rms):-Infinity,crest=rms>0?20*Math.log10(peak/rms):0;results($("meter-results"),[["Peak level",Number.isFinite(pdb)?pdb.toFixed(2)+" dBFS":"−∞ dBFS"],["Average RMS",Number.isFinite(rdb)?rdb.toFixed(2)+" dBFS":"−∞ dBFS"],["Crest factor",crest.toFixed(2)+" dB"],["DC offset",dcOffset.toFixed(5)],["Duration",buffer.duration.toFixed(2)+" s"],["Sample rate",buffer.sampleRate.toLocaleString()+" Hz"],["Channels",String(buffer.numberOfChannels)]]);window.NEXAUREN_ANALYTICS?.track?.("audio_level_analysis",{duration_seconds:Math.round(buffer.duration),channels:buffer.numberOfChannels});const p=document.createElement("p");p.className="producer-harmony-caption";p.textContent="This is a sample-based peak/RMS check, not an EBU R128 or LUFS loudness measurement. The audio was processed in this browser and was not uploaded.";$("meter-results").append(p);}catch(e){$("meter-results").textContent=e?.message||"Could not analyze this audio file.";}finally{$("meter-analyze").disabled=false;$("meter-analyze").textContent="Analyze audio";}});
})();