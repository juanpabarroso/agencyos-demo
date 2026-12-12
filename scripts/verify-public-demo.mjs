import fs from 'node:fs';
import vm from 'node:vm';
import assert from 'node:assert/strict';
const read=p=>fs.readFileSync(p,'utf8');
const main=read('index.html');
const preview=read('cartera-c01.html');
const scripts=[...main.matchAll(/<script\b[^>]*>([\s\S]*?)<\/script>/gi)].map(m=>m[1]);
assert.ok(scripts.length>=3,'Expected current app script blocks');
for(const [i,source] of scripts.entries())new vm.Script(source,{filename:'index-script-'+i+'.js'});
for(const [i,source] of [...preview.matchAll(/<script\b[^>]*>([\s\S]*?)<\/script>/gi)].map(m=>m[1]).entries())new vm.Script(source,{filename:'portfolio-preview-'+i+'.js'});
assert.ok(main.includes('agencyos-c01-real-business-preview-v2'));
assert.ok(['Cerramientos La Janda','PadelDNA','Daniuska Santos Nails'].every(x=>main.includes(x)));
assert.ok(preview.includes('Estudio Aurora')&&preview.includes('ficticios'));
for(const [file,source] of [['index.html',main],['cartera-c01.html',preview]]){
 for(const phrase of ['pdf facilitado por cliente','ficha original de','agencyos-studio-v4']){
  assert.ok(!source.toLowerCase().includes(phrase),file+' includes legacy private fixture marker');
 }
}
console.log('Public app scripts and three real commercial relationship profiles OK');

for(const filename of ['c01-data.js','c01-view.js','c01-events.js'])new vm.Script(read(filename),{filename});
assert.ok(main.includes('id="c01Workspace"'));
assert.ok(!main.includes('>Vista previa C01'));
console.log('Integrated C01 scripts and native navigation OK');
