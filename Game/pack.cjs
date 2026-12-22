const fs=require('fs'),read=f=>fs.readFileSync(f,'utf8')
const sources=Object.fromEntries(fs.readdirSync('surfaces').filter(f=>f.endsWith('.jpg')).map(f=>[f,'data:image/jpeg;base64,'+fs.readFileSync('surfaces/'+f).toString('base64')]))
fs.writeFileSync('maps.js','const maps='+JSON.stringify(sources))
const files=fs.readdirSync('Art').filter(f=>f.endsWith('.glb'))
fs.writeFileSync('models.js','const models='+JSON.stringify(Object.fromEntries(files.map(f=>[f.slice(0,-4),require('zlib').gzipSync(fs.readFileSync('Art/'+f),{level:6}).toString('base64')]))))
const css=read('game.css').replace(/url\(fonts\/([^)]*.ttf)\)/g,(_,name)=>'url(data:font/ttf;base64,'+fs.readFileSync('fonts/'+name).toString('base64')+')')
const html=read('index.html').replace('Art/briefing.webp','data:image/webp;base64,'+fs.readFileSync('Art/briefing.webp').toString('base64')).replace(/<link rel="stylesheet"[^>]+>/,()=>'<style>'+css+'</style>').replace(/<script src="(.*?)"><\/script>/g,(_,file)=>'<script>'+read(file).replace('Art/Price-keyart.png',()=>file==='combat-ui.js'?'data:image/png;base64,'+fs.readFileSync('Art/Price-keyart.png').toString('base64'):'Art/Price-keyart.png').replaceAll('</script>','<\\/script>')+'\n</script>')
fs.writeFileSync('../Captain Price VS Zombies.html',html+'\n<!-- '+['LICENSE-three.txt','fonts/OFL-anton.txt','fonts/OFL-barlowcondensed.txt'].map(read).join('\n')+' -->')
// Serve an early briefing and stream versioned scripts in parallel on the web.
const dist='../dist/'
fs.mkdirSync(dist,{recursive:true})
const manifest=[]
const badge='<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32"><rect width="32" height="32" rx="5" fill="#060c10"/><path fill="#ff591c" d="M4 24 10 8h5L9 24zm7 0 6-16h5l-6 16zm7 0 6-16h5l-6 16z"/></svg>'
const shell=read('index.html').replace('</head>','<link rel="icon" href="data:image/svg+xml,'+encodeURIComponent(badge)+'"></head>').replace(/<link rel="stylesheet"[^>]+>/,()=>'<style>'+css+'</style>')
 .replace('Art/briefing.webp','data:image/webp;base64,'+fs.readFileSync('Art/briefing.webp').toString('base64'))
 .replace(/<script src="(.*?)"><\/script>/g,(_,file)=>{
  if(file==='briefing.js')return '<script>'+read(file)+'</script>'
  let source=read(file)
  if(file==='combat-ui.js')source=source.replace('Art/Price-keyart.png','data:image/png;base64,'+fs.readFileSync('Art/Price-keyart.png').toString('base64'))
  const hash=require('crypto').createHash('sha256').update(source).digest('hex').slice(0,16)
  const url=hash+'.js'
  fs.writeFileSync(dist+url,source)
  manifest.push({url,size:Buffer.byteLength(source)})
  return ''
 })
fs.writeFileSync(dist+'index.html',shell.replace('</body>','<script>window.briefing.download('+JSON.stringify(manifest)+')</script></body>')+'\n<!-- '+['LICENSE-three.txt','fonts/OFL-anton.txt','fonts/OFL-barlowcondensed.txt'].map(read).join('\n')+' -->')
