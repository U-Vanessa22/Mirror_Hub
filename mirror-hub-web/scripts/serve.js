process.env.SERVE_BUILD='1';
const fs=require('node:fs');const path=require('node:path');
if(!fs.existsSync(path.join(__dirname,'..','build','index.html'))){console.error('Run npm run build first.');process.exit(1)}
require('../server/server').createServer().listen(Number(process.env.PORT||3000),process.env.HOST||'127.0.0.1',()=>console.log('Mirror Hub production server ready'));
