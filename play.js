const $=s=>document.querySelector(s),v=$('#movie'),queue=$('#songs'),lines=$('#lyrics'),msg=$('output')
let index=0,last=-1,follow=0,timer
function show(text){msg.textContent=text;msg.hidden=false;clearTimeout(timer);timer=setTimeout(()=>msg.hidden=true,2400)}
function reveal(box,node){if(node)box.scrollTop=node.offsetTop-(box.clientHeight-node.offsetHeight)/2}
function tick(){
 const active=songs[index].lines.findLastIndex(x=>x[0]<=v.currentTime+0.03)
 if(last===active)return
 lines.children[last]?.classList.remove('on')
 last=active;lines.children[last]?.classList.add('on')
 if(!lines.hidden&&Date.now()>follow)reveal(lines,lines.children[last])
}
function tab(lyrics){
 queue.hidden=lyrics;lines.hidden=!lyrics
 ;['#list','#words'].forEach((id,j)=>{$(id).classList.toggle('on',!!j===lyrics);$(id).setAttribute('aria-pressed',!!j===lyrics)})
 if(lyrics){follow=0;reveal(lines,lines.children[last])}
 else reveal(queue,queue.children[index])
}
function go(){v.play().catch(e=>{if(e.name==='NotAllowedError')show('请轻点视频开始播放')})}
function load(n,play=false){
 index=(n+songs.length)%songs.length
 const t=songs[index]
 v.pause();$('#fail').hidden=true
 $('#name').textContent=t.cn;$('#english').textContent=t.en
 const hash='#song-'+t.id
 if(location.hash!==hash)history.replaceState(null,'',hash)
 document.title=t.cn+' · 小宝和动物朋友们'
 v.poster='media/'+t.id+'.jpg';v.src='media/'+t.id+'.mp4'
 Array.from(queue.children).forEach((b,j)=>{b.classList.toggle('on',j===index);b.setAttribute('aria-current',j===index)})
 lines.replaceChildren();last=-1;follow=0
 t.lines.forEach(([time,en,zh,role])=>{
 const b=document.createElement('button');b.className='sentence'
 if(role==='小宝接唱'){const kid=document.createElement('div');kid.className='kid';kid.textContent='小宝唱';b.append(kid)}
 b.append(en==='♫'?'♫ '+role:en)
 const sub=document.createElement('span');sub.textContent=zh;b.append(sub)
 b.onclick=()=>{follow=0;v.currentTime=time;tick();go()};lines.append(b)
 })
 tick();if(!queue.hidden)reveal(queue,queue.children[index])
 if(play)go()
}
songs.forEach((t,j)=>{
 const b=document.createElement('button');b.className='track'
 b.innerHTML='<img alt="" src="media/'+t.id+'s.jpg"><div>'+t.cn+'<span>'+t.en+'</span></div><time>'+Math.floor(t.length/60)+':'+String(t.length%60).padStart(2,'0')+'</time>'
 b.onclick=()=>{if(j!==index)load(j,true);else go();tab(true)}
 queue.append(b)
})
$('#list').onclick=()=>tab(false);$('#words').onclick=()=>tab(true)
$('#prev').onclick=()=>load(index-1,true);$('#next').onclick=()=>load(index+1,true)
$('#retry').onclick=()=>load(index,true)
$('#mode').onclick=e=>{v.loop=!v.loop;e.currentTarget.textContent=v.loop?'单曲循环':'顺序播放'}
v.onended=()=>{if(!v.loop&&index<songs.length-1)load(index+1,true)}
v.ontimeupdate=v.onseeked=tick;v.onerror=()=>{$('#fail').hidden=false}
for(const event of ['wheel','touchstart'])lines.addEventListener(event,()=>follow=Date.now()+4800,{passive:true})
$('#share').onclick=async()=>{
 const url=location.href
 if(navigator.share){try{await navigator.share({title:document.title,url});return}catch(e){if(e.name==='AbortError')return}}
 try{await navigator.clipboard.writeText(url);show('已复制这首歌的链接')}catch{prompt('复制这首歌的链接',url)}
}
function fromLink(){load(Math.max(0,songs.findIndex(t=>location.hash==='#song-'+t.id)))}
const shared=location.hash.startsWith("#song-");window.onhashchange=fromLink;fromLink();tab(shared)
