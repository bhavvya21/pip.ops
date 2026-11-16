import{build as viteBuild}from'vite';
import{build as bundle}from'esbuild';
import{readdir,readFile,writeFile,mkdir}from'node:fs/promises';
import path from'node:path';
await viteBuild({build:{outDir:'dist/client',emptyOutDir:true}});
const assets={};
async function walk(dir){for(const entry of await readdir(dir,{withFileTypes:true})){const file=path.join(dir,entry.name);if(entry.isDirectory())await walk(file);else{const name='/'+path.relative('dist/client',file).split(path.sep).join('/');assets[name]={body:await readFile(file,'utf8'),type:name.endsWith('.js')?'text/javascript; charset=utf-8':name.endsWith('.css')?'text/css; charset=utf-8':'text/html; charset=utf-8'};}}}
await walk('dist/client');await mkdir('.generated',{recursive:true});await writeFile('.generated/assets.js','export default '+JSON.stringify(assets));
await mkdir('dist/server',{recursive:true});await bundle({entryPoints:['worker/index.js'],bundle:true,format:'esm',platform:'browser',target:'es2022',outfile:'dist/server/index.js',minify:true});
await mkdir('dist/.openai',{recursive:true});await writeFile('dist/.openai/hosting.json',await readFile('.openai/hosting.json'));
console.log('Built pip.ops API and frontend in one Worker module.');
