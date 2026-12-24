import {createRequire} from 'module';import os from 'os';
const {chromium}=createRequire(os.homedir()+'/.cache/shio-tools/')('playwright-core');
for(const args of [['--use-angle=metal'],['--use-angle=gl'],['--use-angle=swiftshader','--enable-unsafe-swiftshader']]){
 const b=await chromium.launch({channel:'chrome',args});const p=await b.newPage();
 console.log(args[0],await p.evaluate(()=>{const g=document.createElement('canvas').getContext('webgl2');if(!g)return 'none';const e=g.getExtension('WEBGL_debug_renderer_info');return e?g.getParameter(e.UNMASKED_RENDERER_WEBGL):'?'}));await b.close();}
