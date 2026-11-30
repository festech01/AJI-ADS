function audioPanel(){
 return heading('Voice studio','Audition a voice for your design campaign, then record an English voice-over.')+'<section class="panel fields"><div class="tools"><label>Accent<select class="field" id="voiceAccent"></select></label><label>Voice<select class="field" id="voiceGender"><option>All voices</option><option>Female</option><option>Male</option></select></label></div><label for="voiceSelect">Character</label><select class="field" id="voiceSelect"></select><p id="voiceCount" class="muted" role="status"></p><button class="secondary" id="previewVoice">Listen to sample</button><label for="voiceScript">Voice-over script</label><textarea class="field" id="voiceScript" maxlength="500" rows="4" placeholder="Write the words you want customers to hear."></textarea><p class="muted">English narration runs on your device. First use downloads a voice model (77 MB) plus the speech engine. Preview clips use much less data.</p><button class="primary" id="recordVoice">Generate voice-over</button><p id="voiceStatus" role="status"></p><audio id="voicePlayer" controls style="width:100%" hidden></audio><a id="voiceDownload" download="aji-voice-over.wav" hidden>Download WAV</a><p><a href="/voice-credits.html" target="_blank" rel="noopener">Voice credits</a></p></section>';
}
let stopVoiceStudio;
async function bindVoiceStudio(){
 const picker=$('voiceSelect'),player=$('voicePlayer'),status=$('voiceStatus'),gen=$('recordVoice'),preview=$('previewVoice'),save=$('voiceDownload'),script=$('voiceScript');
 let worker,url,busy=false,alive=true;
 const reset=()=>{player.pause();player.removeAttribute('src');player.load();player.hidden=true;save.hidden=true;if(url)URL.revokeObjectURL(url);url=null};
 stopVoiceStudio=()=>{alive=false;worker?.terminate();reset()};
 script.value=aiPlan?.voiceover||'';
 const safePlay=()=>player.play().catch(()=>{if(alive)status.textContent='Tap Play to listen.'});
 try{
  const response=await fetch('/voices.json');if(!response.ok)throw Error('Voice library unavailable.');const voices=await response.json();if(!alive)return;
  const accent=$('voiceAccent'),gender=$('voiceGender');accent.replaceChildren(...['All accents',...new Set(voices.map(v=>v.accent))].map(a=>new Option(a,a)));
  function filter(){reset();const list=voices.filter(v=>(accent.selectedIndex===0||v.accent===accent.value)&&(gender.selectedIndex===0||v.gender===gender.value));
   picker.replaceChildren(...list.map(v=>new Option([v.accent,v.region,v.gender,v.id.toUpperCase()].filter(Boolean).join(' · '),v.id)));$('voiceCount').textContent=list.length+' of '+voices.length+' voices';gen.disabled=preview.disabled=!list.length}
  filter();accent.onchange=gender.onchange=filter;picker.onchange=reset;
  function lock(flag){busy=flag;[picker,accent,gender,script,gen,preview].forEach(e=>e.disabled=flag)}
  preview.onclick=()=>{reset();const v=voices.find(v=>v.id===picker.value);if(!v)return;player.hidden=false;status.textContent='Voice sample · '+v.id.toUpperCase();player.src='https://huggingface.co/rhasspy/piper-voices/resolve/217ddc7/en/en_GB/vctk/medium/samples/speaker_'+v.speaker+'.mp3';safePlay()};
  player.onerror=()=>{if(alive&&player.getAttribute('src'))status.textContent='Audio could not load. Check the connection and try again.'};
  gen.onclick=()=>{if(busy||!script.value.trim()){status.textContent='Enter your script first.';return}reset();lock(true);status.textContent='Loading the speech engine and voice model…';
   const fail=m=>{worker?.terminate();worker=null;status.textContent=m;lock(false)};
   try{worker??=new Worker('/narration-worker.js');worker.onerror=()=>fail('The speech engine could not load. Check your connection or try a current desktop browser.');worker.onmessage=({data})=>{if(data.status){status.textContent=data.status;return}if(data.error){fail(data.error);return}url=URL.createObjectURL(new Blob([data.audio],{type:'audio/wav'}));player.src=url;save.href=url;player.hidden=save.hidden=false;status.textContent='Your voice-over is ready.';lock(false);safePlay()};worker.postMessage({voice:picker.value,text:script.value.trim()})}catch(e){fail(e.message)}};
 }catch(e){if(alive){status.textContent=e.message;gen.disabled=preview.disabled=true}}
}
