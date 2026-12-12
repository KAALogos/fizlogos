// Eksport karty wzorów do pliku dla GPT (opisy symboli i warunki stosowalności)
const fs=require("fs"),vm=require("vm"),path=require("path");
const ctx={};vm.createContext(ctx);vm.runInContext(fs.readFileSync(path.join(__dirname,"../../src/wzory.js"),"utf8")+";globalThis.K=KARTA;",ctx);
const out=["# Karta wzorów CKE – lista wzorów w portalu fizLOGOS (stan 12.12.2026)","","Zapis: _{x} indeks dolny, ^{x} lub ² potęga, →{x} symbol wektora. Kolumna „działy” – działy portalu, w których wzór jest pokazywany.",""];
let g="";
ctx.K.forEach(([id,grupa,dzialy,nazwa,wzor])=>{if(grupa!==g){g=grupa;out.push(`## ${g}`,"");}out.push(`- \`${id}\` · ${nazwa} · **${wzor}** · działy: ${dzialy}`);});
fs.writeFileSync(process.argv[2],out.join("\n")+"\n","utf8");console.log("wzorów:",ctx.K.length);
