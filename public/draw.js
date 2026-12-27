// Draws a labelled diagram (not to scale) from a question's topic and numbers.
function drawing(x){
const q=x.q,t=x.t||'',v=(q.match(/-?\d+(\.\d+)?/g)||[]).map(Number),[a,b,c,d]=v;
const L=(d)=>`<path d="${d}"/>`,T=(X,Y,s)=>`<text x="${X}" y="${Y}" text-anchor="middle">${s}</text>`,O=(X,Y,r)=>`<circle cx="${X}" cy="${Y}" r="${r}"/>`,E=(Y)=>`<ellipse cx="130" cy="${Y}" rx="55" ry="14"/>`,dot=(X,Y)=>`<circle cx="${X}" cy="${Y}" r="3" fill="currentColor"/>`;
const rad=g=>g*Math.PI/180,at=(X,Y,r,g)=>`${(X+r*Math.cos(rad(g))).toFixed(1)} ${(Y-r*Math.sin(rad(g))).toFixed(1)}`;
const rect=(w,h)=>L('M50 30H210V120H50Z')+T(130,140,w)+T(232,80,h);
const cuboid=(l,w,h)=>L('M55 55H175V125H55ZM55 55L90 25H210L175 55M210 25V95L175 125')+T(115,143,l)+T(212,122,w)+T(32,95,h);
const right=(base,side,hyp,theta)=>L('M60 25V120H210ZM60 108h12v12')+T(135,140,base)+T(32,78,side)+T(150,65,hyp)+(theta?T(175,115,'θ'):'');
const sector=(r,g,label)=>{const s=at(130,90,65,0),e=at(130,90,65,g);return L(`M130 90L${s}A65 65 0 ${g>180?1:0} 0 ${e}Z`)+T(165,105,r)+T(130,80,label)};
const circle=(label,dia)=>O(130,80,60)+dot(130,80)+L(dia?'M70 80H190':'M130 80H190')+T(160,72,label);
const cyl=(r,h)=>E(30)+L('M75 30V120M185 30V120M130 30H185')+`<path d="M75 120A55 14 0 0 0 185 120"/>`+T(157,24,r)+T(215,80,h);
const axes=(pts)=>{const m=Math.max(5,...pts.flatMap(p=>[Math.abs(p[0]),Math.abs(p[1])])),k=65/m;return L('M45 80H215M130 5V155')+T(222,84,'x')+T(140,12,'y')+pts.map(([X,Y,n])=>dot(130+X*k,80-Y*k)+T(130+X*k,72-Y*k,`${n}(${X}, ${Y})`)).join('')};
let s='';
if(/cylindrical tank/.test(q)) s=cyl(a+' m',b+' m');
else if(t==='Length'||t==='Length and circles') s=circle('d = '+a+' cm',true);
else if(/trapezium/.test(q)) s=L('M80 30H170L220 120H40ZM80 30V120')+T(125,22,a+' cm')+T(130,140,b+' cm')+T(108,80,c+' cm');
else if(/tank .* cm by|cuboid/.test(q)) s=cuboid(a+' cm',b+' cm',c+' cm');
else if(/cube of side/.test(q)) s=cuboid(a+' cm',a+' cm',a+' cm');
else if(/angles of a triangle/.test(q)) s=L('M40 125H220L100 25Z')+T(68,118,a+'°')+T(190,118,b+'°')+T(103,52,'?');
else if(t.startsWith('Pythagoras')) s=right(b+' cm',a+' cm','?');
else if(t==='Trigonometry I') s=right('',a+' cm',b+' cm',true);
else if(/included angle/.test(q)) s=L('M40 125H220L170 45Z')+T(130,143,a+' cm')+T(88,78,b+' cm')+T(78,120,c+'°');
else if(/rhombus/.test(q)) s=L('M40 80L130 20L220 80L130 140ZM40 80H220M130 20V140')+T(85,72,a+' cm')+T(160,112,b+' cm');
else if(/sector of radius/.test(q)) s=sector(a+' cm',b,b+'°');
else if(/pie chart/.test(q)) s=O(130,90,65)+sector('',b,b+'°');
else if(/curved surface area of a cylinder/.test(q)) s=cyl(a+' cm',b+' cm');
else if(/volume of a cone/.test(q)) s=E(125)+L('M75 125L130 20L185 125M130 20V125H185')+T(158,118,a+' cm')+T(108,85,b+' cm');
else if(/tangent/.test(t+q)&&/external point/.test(q)) {const P=225,cx=80,r=45,u=r/(P-cx),px=(cx+r*u).toFixed(1),py=(80-r*Math.sqrt(1-u*u)).toFixed(1);s=O(cx,80,r)+dot(cx,80)+L(`M${cx} 80H${P}L${px} ${py}Z`)+T(150,96,a+' cm')+T(75,55,b+' cm')+T(170,50,'?')+T(234,84,'P')}
else if(t==='Loci') s=circle(a+' cm');
else if(/midpoint/.test(q)) s=axes([[a,b,'A'],[c,d,'B']])+L('');
else if(/^(Reflect|Rotate)/.test(q)) s=axes([[a,b,'P']]);
else if(/subtends/.test(q)) s=O(130,80,65)+L(`M${at(130,80,65,270-a/2)}L130 80L${at(130,80,65,270+a/2)}L130 15Z`)+dot(130,80)+T(130,100,a+'°')+T(130,38,'?');
else if(/Maximise/.test(q)) s=L('M50 10V130H230M50 30L170 130Z')+T(40,34,c)+T(170,148,c)+T(85,105,'region')+T(232,148,'x')+T(36,14,'y');
else if(/bisected/.test(q)) s=L(`M50 130H220M50 130L${at(50,130,120,a)}`)+`<path stroke-dasharray="5" d="M50 130L${at(50,130,140,a/2)}"/>`+T(100,150,a+'° bisected');
else if(/amplitude/.test(q)) s=L('M30 80H240M30 15V145')+L('M30 80'+Array.from({length:101},(_,i)=>`L${30+i*2} ${80-50*Math.sin(i*Math.PI/50)}`).join(''))+T(16,34,a)+T(230,100,(360/b).toFixed(1).replace('.0','')+'°');
else if(t==='Perimeter') s=rect(a+' m',b+' m');
return s?`<svg viewBox="0 0 260 160" style="display:block;margin:auto;width:100%;max-width:280px;fill:none;stroke:currentColor;stroke-width:1.5" role="img" aria-label="Diagram for this question">${s.replace(/<text /g,'<text fill="currentColor" stroke="none" font-size="12" ')}</svg><p style="text-align:center;font-size:12px">Diagram not to scale</p>`:''}
