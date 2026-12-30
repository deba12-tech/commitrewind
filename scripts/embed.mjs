import {readFile,writeFile} from 'node:fs/promises';
import {createHash} from 'node:crypto';
const [template,style,client,core,engine,sfx,dash]=await Promise.all(['src/index.html','src/style.css','src/app.js','src/worker-core.mjs','src/arcade-engine.mjs','src/sfx.js','src/dash-ui.js'].map(x=>readFile(x,'utf8')));
const app=engine.replace(/^export /gm,'')+'\n'+sfx+'\n'+dash+'\n'+client;
const shortHash=s=>createHash('sha256').update(s).digest('hex').slice(0,12);
const stylePath='/assets/style-'+shortHash(style)+'.css',clientPath='/assets/app-'+shortHash(app)+'.js';
const page=template.replace('/style.css"',stylePath+'"').replace('/app.js"',clientPath+'"');
await writeFile('worker/index.js','const STYLE_PATH='+JSON.stringify(stylePath)+';\nconst CLIENT_PATH='+JSON.stringify(clientPath)+';\nconst PAGE='+JSON.stringify(page)+';\nconst STYLE='+JSON.stringify(style)+';\nconst CLIENT='+JSON.stringify(app)+';\n'+core);
