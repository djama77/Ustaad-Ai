import {mkdir,writeFile} from 'node:fs/promises';
const urls=['https://api.alquran.cloud/v1/quran/quran-uthmani','https://alquran.api.islamic.network/v1/quran/quran-uthmani'];
let data;
for(const url of urls){try{const r=await fetch(url,{signal:AbortSignal.timeout(60000)});if(!r.ok)throw Error('HTTP '+r.status);const j=await r.json();if(j.code!==200||j.data?.surahs?.length!==114)throw Error('Invalid Quran');data=j.data.surahs;break}catch(e){console.error(url,e.message)}}
if(!data||data.reduce((n,s)=>n+s.ayahs.length,0)!==6236)throw Error('Corpus incomplete');
await mkdir('www/data',{recursive:true});
await writeFile('www/data/quran.json',JSON.stringify(data));
console.log('114 sourates, 6236 versets');
