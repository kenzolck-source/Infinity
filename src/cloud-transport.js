// The provider stores only ciphertext. Authentication tokens and wrapping
// keys are derived separately. Nothing private belongs in the game payload.
(function(global) {
  "use strict";
  const endpoint = "https://infinity-saves-v1.monday-wife-ig-cloud-publisher.workers.dev/v1/";
  const playerURL = "https://kenzolck-source.github.io/Infinity/#join=";
  const alphabet = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
  const payloadLimit = 768*1024;
  const plainLimit = 16*1024*1024;
  const encode = text=>new TextEncoder().encode(text);
  const decode = data=>new TextDecoder("utf-8",{fatal:true}).decode(data);
  const random = length=>global.crypto.getRandomValues(new Uint8Array(length));
  const hex = bytes=>Array.from(bytes,b=>b.toString(16).padStart(2,"0")).join("");
  const hash = async text=>hex(new Uint8Array(await crypto.subtle.digest("SHA-256",encode(text))));
  const rev = ()=>hex(random(16));
  const tag = revision=>'"'+revision+'"';
  const makeCode = ()=>Array.from(random(20),b=>alphabet[b&31]).join("");
  function fail(code) { throw new Error(code); }
  function normalize(value) {
    const code=String(value).trim().toUpperCase().replace(/[-\s]/g,"");
    if (code.length!==20 || [...code].some(x=>!alphabet.includes(x))) fail("code");
    return code;
  }
  function available() {
    try { return Boolean(global.isSecureContext && global.crypto?.subtle && global.indexedDB); }
    catch { return false; }
  }
  function base64(bytes) {
    let data="";
    for (let i=0;i<bytes.length;i+=16384) data+=String.fromCharCode(...bytes.subarray(i,i+16384));
    return btoa(data).replace(/\+/g,"-").replace(/\//g,"_").replace(/=+$/,"");
  }
  function unbase64(value) {
    if (!/^[\w-]+$/.test(value) || value.length>payloadLimit) fail("invalid");
    return Uint8Array.from(atob(value.replace(/-/g,"+").replace(/_/g,"/")),c=>c.charCodeAt(0));
  }
  async function derive(secret,purpose) {
    const material=await crypto.subtle.importKey("raw",secret,"HKDF",false,["deriveKey","deriveBits"]);
    const params=use=>({name:"HKDF",hash:"SHA-256",salt:encode("infinity/v1/"+purpose),info:encode(use)});
    const auth=base64(new Uint8Array(await crypto.subtle.deriveBits(params("access"),material,256)));
    const key=await crypto.subtle.deriveKey(params("encryption"),material,{name:"AES-GCM",length:256},false,["encrypt","decrypt"]);
    return {auth,key};
  }
  async function seal(key,bytes,label) {
    const iv=random(12);
    const enc=new Uint8Array(await crypto.subtle.encrypt({name:"AES-GCM",iv,additionalData:encode(label)},key,bytes));
    const result=new Uint8Array(iv.length+enc.length);
    result.set(iv);
    result.set(enc,iv.length);
    return base64(result);
  }
  async function open(key,data,label) {
    try {
      const bytes=unbase64(data);
      const plain=await crypto.subtle.decrypt({name:"AES-GCM",iv:bytes.subarray(0,12),additionalData:encode(label)},key,bytes.subarray(12));
      return new Uint8Array(plain);
    } catch { fail("invalid"); }
  }
  async function transcode(bytes,stream) {
    const reader=new Blob([bytes]).stream().pipeThrough(stream).getReader();
    const pieces=[];
    let total=0;
    for (;;) {
      const {done,value}=await reader.read();
      if (done) break;
      total+=value.byteLength;
      if (total>plainLimit) { await reader.cancel(); fail("large"); }
      pieces.push(value);
    }
    return new Uint8Array(await new Blob(pieces).arrayBuffer());
  }
  async function pack(snapshot) {
    const data=encode(JSON.stringify(snapshot));
    if (data.length>plainLimit) fail("large");
    const gzip=typeof CompressionStream!=="undefined" && typeof DecompressionStream!=="undefined";
    const source=gzip ? await transcode(data,new CompressionStream("gzip")) : data;
    const body=new Uint8Array(source.length+1);
    body[0]=gzip?1:0;
    body.set(source,1);
    return body;
  }
  async function unpack(body) {
    if (body[0]===1 && typeof DecompressionStream==="undefined") fail("browser");
    if (body[0]!==1 && body[0]!==0) fail("version");
    try {
      const raw=body[0]===1?await transcode(body.subarray(1),new DecompressionStream("gzip")):body.subarray(1);
      return JSON.parse(decode(raw));
    } catch { fail("invalid"); }
  }
  async function request(resource,auth,method,headers={},body) {
    const control = new AbortController();
    const timer = setTimeout(()=>control.abort(),15000);
    try {
      const response=await global.fetch(endpoint+resource,{
        method,headers:{Authorization:"Bearer "+auth,...headers},body,
        cache:"no-store",credentials:"omit",redirect:"error",referrerPolicy:"no-referrer",
        keepalive:method==="PUT" && body.length<60000,
        signal:control.signal
      });
      const status=response.status;
      if (status===412) fail("race");
      if (status===404) fail(resource==="claim"?"expired":"missing");
      if (status===429) fail("slow");
      if (status===413) fail("large");
      if (status===503 || status>=500) fail("service");
      if (![200,204,304].includes(status)) fail("response");
      const text=status===200?await response.text():"";
      const revision=(response.headers.get("ETag")||"").slice(1,-1);
      const stamp=Number(response.headers.get("X-Saved"));
      if (resource==="save" && method!=="DELETE" &&
          (!/^[0-9a-f]{32}$/.test(revision) || !(stamp>0))) fail("response");
      return {status,text,revision,stamp};
    } finally { clearTimeout(timer); }
  }

  async function vault(master) {
    const {key,auth}=await derive(master,"save");
    return {
      async get(previous) {
        const {status,text,revision,stamp}=await request("save",auth,"GET",previous?{"If-None-Match":tag(previous)}:{});
        if (status===304 && revision===previous) return null;
        const snapshot=await unpack(await open(key,text,"save/"+revision));
        return {snapshot,revision,stamp};
      },
      async put(previous,next,snapshot) {
        const body=await seal(key,await pack(snapshot),"save/"+next);
        if (body.length>payloadLimit) fail("large");
        const headers=previous?{"If-Match":tag(previous)}:{"If-None-Match":"*"};
        const result=await request("save",auth,"PUT",{...headers,"X-Next":next},body);
        if (result.revision!==next || result.status!==204) fail("response");
        return result.stamp;
      },
      async issue() {
        const code=makeCode();
        const pair=await derive(encode(code),"link");
        const envelope=await seal(pair.key,master,"infinity/v1/pair");
        const expires=Date.now()+300000;
        await request("link",auth,"POST",{"X-Claim":pair.auth},envelope);
        return {code,url:playerURL+code,expires};
      },
      async cancel(code) {
        const pair=await derive(encode(normalize(code)),"link");
        await request("link",auth,"DELETE",{"X-Claim":pair.auth});
      },
      remove:revision=>request("save",auth,"DELETE",{"If-Match":tag(revision)})
    };
  }

  async function redeem(value) {
    const pair=await derive(encode(normalize(value)),"link");
    const {text}=await request("claim",pair.auth,"POST");
    const master=await open(pair.key,text,"infinity/v1/pair");
    if (master.length!==32) fail("invalid");
    return master;
  }

  global.MainGodCloudWire={available,hash,rev,normalize,vault,redeem,generate:()=>random(32)};
})(typeof window==="undefined"?globalThis:window);
