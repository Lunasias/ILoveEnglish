// รวมไลบรารีล็อกอินเป็นไฟล์เดียวตอน deploy จึงไม่ต้องพึ่ง CDN สำหรับระบบบัญชี
import {build} from 'esbuild'
await build({entryPoints:['public/app.js'],bundle:true,format:'esm',outfile:'public/site.js',minify:true})
