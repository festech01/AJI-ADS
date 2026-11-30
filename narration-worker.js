// English multi-speaker Piper model trained on CSTR VCTK. See voice-credits.html.
const modelRoot='https://huggingface.co/rhasspy/piper-voices/resolve/217ddc7/en/en_GB/vctk/medium/';
const runtime='https://cdn.jsdelivr.net/npm/onnxruntime-web@1.18.0/dist/';
const wasm='https://cdn.jsdelivr.net/npm/@diffusionstudio/piper-wasm@1.0.0/build/';
let loaded;
async function engine(){
 importScripts(runtime+'ort.min.js');
 ort.env.wasm.numThreads=1;ort.env.wasm.wasmPaths=runtime;
 const {createPiperPhonemize}=await import('https://cdn.jsdelivr.net/gh/Mintplex-Labs/piper-tts-web@5f06fa07a4284d846a43a0477a09fb15b4769157/src/piper.js');
 const model=modelRoot+'en_GB-vctk-medium.onnx';
 const configResponse=await fetch(model+'.json');if(!configResponse.ok)throw Error('Voice settings could not load.');
 const config=await configResponse.json();let cache;try{cache=await caches.open('aji-vctk-217ddc7')}catch{}
 let response=await cache?.match(model);if(!response){response=await fetch(model);if(!response.ok)throw Error('The voice model download failed.');if(cache)try{await cache.put(model,response.clone())}catch{}}
 const session=await ort.InferenceSession.create(await response.arrayBuffer(),{executionProviders:['wasm']});
 return {session,config,createPiperPhonemize};
}
function wave(samples,rate){
 const out=new ArrayBuffer(44+samples.length*2),v=new DataView(out);
 const label=(pos,s)=>Array.from(s).forEach((x,i)=>v.setUint8(pos+i,x.charCodeAt(0)));
 label(0,'RIFF');v.setUint32(4,out.byteLength-8,true);label(8,'WAVE');label(12,'fmt ');v.setUint32(16,16,true);v.setUint16(20,1,true);v.setUint16(22,1,true);v.setUint32(24,rate,true);v.setUint32(28,rate*2,true);v.setUint16(32,2,true);v.setUint16(34,16,true);label(36,'data');v.setUint32(40,out.byteLength-44,true);
 samples.forEach((x,i)=>v.setInt16(44+i*2,Math.round(Math.max(-1,Math.min(1,x))*32767),true));return out;
}
self.onmessage=async({data})=>{
 try{
  loaded??=engine();const {session,config,createPiperPhonemize}=await loaded;
  if(!Object.hasOwn(config.speaker_id_map,data.voice)||!data.text.trim()||data.text.length>500)throw Error('Choose a voice and enter up to 500 characters.');
  postMessage({status:'Recording narration…'});let ids=[];
  const phon=await createPiperPhonemize({locateFile:n=>wasm+n,print:s=>{const a=JSON.parse(s).phoneme_ids;if(Array.isArray(a))ids.push(...a)},printErr:()=>{}});
  phon.callMain(['-l',config.espeak.voice,'--input',JSON.stringify([{text:data.text}]),'--espeak_data','/espeak-ng-data']);
  if(!ids.length)throw Error('The script could not be pronounced.');
  const ints=(a,shape)=>new ort.Tensor('int64',BigInt64Array.from(a,BigInt),shape);
  const p=config.inference,{output}=await session.run({input:ints(ids,[1,ids.length]),input_lengths:ints([ids.length],[1]),scales:new ort.Tensor('float32',Float32Array.of(p.noise_scale,p.length_scale,p.noise_w),[3]),sid:ints([config.speaker_id_map[data.voice]],[1])});
  const audio=wave(output.data,config.audio.sample_rate);postMessage({audio},[audio]);
 }catch(e){loaded=null;postMessage({error:e.message||'Recording failed. Try a shorter script or another browser.'})}
};
