const {spawn}=require('node:child_process');
const {createServer}=require('../server/server');
const api=createServer();
api.on('error',e=>{console.error('Booking API:',e.message);process.exit(1)});
api.listen(4000,'127.0.0.1',()=>{
 if(!process.env.ADMIN_TOKEN)console.warn('Admin disabled until ADMIN_TOKEN is set.');
 const child=spawn(process.execPath,[require.resolve('react-scripts/scripts/start')],{stdio:'inherit',env:{...process.env,PORT:process.env.PORT||'3000'}});
 const stop=()=>{child.kill();api.close(()=>process.exit(0));};process.on('SIGINT',stop);process.on('SIGTERM',stop);child.on('exit',code=>api.close(()=>process.exit(code||0)));
});
