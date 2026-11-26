(()=>{
const Q=s=>document.querySelector(s);
const vnd=n=>new Intl.NumberFormat('vi-VN').format(Math.round(n))+'₫';
const ST={new:'Chờ xác nhận',confirmed:'Đã xác nhận',shipping:'Đang giao',done:'Hoàn thành',cancelled:'Đã hủy'};
let C=[],ov={},cart={},db=null,uid=null,admin=false,mine=[],stat={},orders=[];
const h=(t,a={},...k)=>{const e=document.createElement(t);for(const[x,v]of Object.entries(a)){if(x==='on')for(const[ev,f]of Object.entries(v))e.addEventListener(ev,f);else if(x==='text')e.textContent=v;else e[x]=v}k.flat().forEach(c=>c!=null&&e.append(c));return e};
const pr=p=>(ov[p.id]&&ov[p.id].price)||p.price*25000;
const sk=p=>ov[p.id]&&ov[p.id].stock!=null?ov[p.id].stock:20;
const hid=p=>!!(ov[p.id]&&ov[p.id].hidden);
const msg=(t)=>{const m=Q('#sm-msg');m.textContent=t;};
function grid(){const g=Q('#sm-grid');g.replaceChildren();
 C.filter(p=>!hid(p)).forEach(p=>{const sel=h('select',{},...p.sizes.map(s=>h('option',{value:s,text:s})));
  const out=sk(p)<=0;
  g.append(h('div',{className:'sm-card'},h('img',{src:p.image,alt:p.name,loading:'lazy'}),h('div',{className:'sm-t',text:p.name}),h('div',{className:'sm-p',text:vnd(pr(p))}),
   h('div',{className:'sm-s',text:out?'Hết hàng':'Còn '+sk(p)}),sel,
   h('button',{text:out?'Hết hàng':'Thêm vào giỏ',disabled:out,on:{click:()=>{const k=p.id+'|'+sel.value,c=cart[k]||{id:p.id,size:sel.value,qty:0};
     if(c.qty+1>sk(p))return msg('Không đủ tồn kho cho '+p.name);c.qty++;cart[k]=c;msg('');cartUI()}}})))})}
function cartUI(){const b=Q('#sm-cart-items');b.replaceChildren();let t=0;const es=Object.entries(cart);
 es.forEach(([k,c])=>{const p=C.find(x=>x.id===c.id);if(!p)return;t+=pr(p)*c.qty;
  b.append(h('div',{className:'sm-row'},h('span',{text:p.name+' ('+c.size+') × '+c.qty}),h('span',{text:vnd(pr(p)*c.qty)}),h('button',{text:'✕','aria-label':'Xóa',on:{click:()=>{delete cart[k];cartUI()}}})))});
 if(!es.length)b.append(h('p',{className:'sm-muted',text:'Giỏ hàng trống.'}));
 Q('#sm-total').textContent='Tổng: '+vnd(t);Q('#sm-count').textContent=es.reduce((s,[,c])=>s+c.qty,0)}
async function order(e){e.preventDefault();const f=new FormData(e.target),es=Object.values(cart);
 if(!es.length)return msg('Giỏ hàng trống.');if(!db)return msg('Cần đăng nhập claude.ai (được chủ trang mời) để đặt hàng.');
 for(const c of es){const p=C.find(x=>x.id===c.id);if(c.qty>sk(p))return msg('Không đủ tồn kho: '+p.name)}
 const items=es.map(c=>{const p=C.find(x=>x.id===c.id);return{id:p.id,name:p.name,size:c.size,qty:c.qty,price:pr(p)}});
 const total=items.reduce((s,i)=>s+i.price*i.qty,0),id='o'+Date.now().toString(36)+Math.random().toString(36).slice(2,7);
 const o={id,uid,name:String(f.get('name')).slice(0,80),phone:String(f.get('phone')).slice(0,20),address:String(f.get('address')).slice(0,200),items,total,pay:'COD',status:'new',created:Date.now()};
 try{const ref=db.collection('orders').doc(uid),sn=await ref.get(),old=sn.exists?(sn.data().orders||[]):[];await ref.set({orders:[...old,o].slice(-50)});
  await db.collection('data/users/'+uid+'/orders').doc(id).set(o);cart={};cartUI();e.target.reset();msg('Đặt hàng thành công! Mã đơn: '+id)}catch(x){msg('Không đặt được hàng: '+(x.message||x.code))}}
function myUI(){const b=Q('#sm-mine');b.replaceChildren();mine.sort((a,c)=>c.created-a.created).forEach(o=>b.append(h('div',{className:'sm-row'},h('span',{text:o.id+' · '+vnd(o.total)}),h('span',{text:ST[stat[o.id]]||ST.new}))));
 if(!mine.length)b.append(h('p',{className:'sm-muted',text:'Chưa có đơn hàng.'}))}
function adminUI(){const a=Q('#sm-admin');a.hidden=!admin;if(!admin)return;const ol=Q('#sm-orders');ol.replaceChildren();
 orders.sort((x,y)=>y.created-x.created).forEach(o=>{const cur=stat[o.id]||'new',s=h('select',{},...Object.entries(ST).map(([k,v])=>h('option',{value:k,text:v,selected:k===cur})));
  s.addEventListener('change',async()=>{const was=stat[o.id]||'new';try{await db.collection('status').doc(o.id).set({status:s.value});
   if(s.value==='confirmed'&&was==='new')for(const i of o.items){const p=C.find(x=>x.id===i.id);await db.collection('products').doc(i.id).set({...(ov[i.id]||{}),stock:Math.max(0,sk(p)-i.qty)})}}catch(x){msg('Lỗi: '+(x.message||x.code))}});
  ol.append(h('div',{className:'sm-ord'},h('b',{text:o.id+' · '+vnd(o.total)+' · COD'}),h('div',{text:o.name+' · '+o.phone+' · '+o.address}),h('div',{className:'sm-muted',text:o.items.map(i=>i.name+' ('+i.size+')×'+i.qty).join(', ')}),s))});
 if(!orders.length)ol.append(h('p',{className:'sm-muted',text:'Chưa có đơn hàng.'}));
 const pl=Q('#sm-prods');pl.replaceChildren();C.forEach(p=>{const pi=h('input',{type:'number',min:0,value:pr(p)}),si=h('input',{type:'number',min:0,value:sk(p)}),hi=h('input',{type:'checkbox',checked:hid(p)});
  pl.append(h('div',{className:'sm-row'},h('span',{text:p.name}),pi,si,h('label',{},hi,' Ẩn'),h('button',{text:'Lưu',on:{click:async()=>{try{await db.collection('products').doc(p.id).set({price:Math.max(0,+pi.value||0),stock:Math.max(0,Math.floor(+si.value||0)),hidden:hi.checked});msg('Đã lưu '+p.name)}catch(x){msg('Lỗi: '+(x.message||x.code))}}}})))})}
Q('#sm-form').addEventListener('submit',order);cartUI();myUI();
fetch('native-catalog.json').then(r=>r.json()).then(j=>{C=j.items;grid();adminUI()});
(async()=>{try{if(!window.claude)throw 0;const u=await window.claude.use('user'),d=await window.claude.use('db');if(!d||!u){Q('#sm-acct').textContent='Chế độ xem: đăng nhập claude.ai để đặt hàng.';return}
 db=d;uid=await u.id();admin=await u.isOwner();Q('#sm-acct').textContent=admin?'Tài khoản: Quản trị viên':'Tài khoản: Khách hàng';
 db.collection('products').onSnapshot(s=>{ov={};s.docs.forEach(d=>ov[d.id]=d.data());grid();adminUI()});
 db.collection('data/users/'+uid+'/orders').onSnapshot(s=>{mine=s.docs.map(d=>d.data());myUI()});
 db.collection('status').onSnapshot(s=>{stat={};s.docs.forEach(d=>stat[d.id]=(d.data()||{}).status);myUI();adminUI()});
 if(admin)db.collection('orders').onSnapshot(s=>{orders=s.docs.flatMap(d=>(d.data()||{}).orders||[]);adminUI()})}catch(x){Q('#sm-acct').textContent='Chế độ xem: chưa có backend. Hãy xem README để kết nối.'}})();
})();

document.getElementById('cf').addEventListener('submit',e=>{e.preventDefault();const f=new FormData(e.target);location.href='mailto:hello@shopmate.example?subject='+encodeURIComponent('Message from '+f.get('name'))+'&body='+encodeURIComponent(f.get('msg')+'\n\n'+f.get('email'))})
