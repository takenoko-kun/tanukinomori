const line=(d,c='#352920',w=2)=>'<path d="'+d+'" stroke="'+c+'" stroke-width="'+w+'" fill="none"/>'
const poly=(d,c)=>'<path d="M'+d+'Z" fill="'+c+'"/>'
const rect=(x,y,w,h,c)=>'<rect x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'" rx="1" fill="'+c+'"/>'
const oval=(x,y,w,h,c)=>'<ellipse cx="'+x+'" cy="'+y+'" rx="'+w+'" ry="'+h+'" fill="'+c+'"/>'
const rot=(d,s)=>'<g transform="rotate('+d+' 24 24)">'+s+'</g>'
const iso=(x,y,w,h,c,l,r)=>poly(x+' '+y+'l'+w+' -6 10 6 -'+w+' 6',l)+poly(x+' '+y+'l10 6v'+h+'l-10 -6',r)+poly((x+10)+' '+(y+6)+'l'+w+' -6v'+h+'l-'+w+' 6',c)
const pole=(d,c,l,x)=>rot(d,rect(x,5,6,38,c)+line('M'+(x+2)+' 8v30',l,1.5))
const log=(x,y)=>poly(x+' '+y+'l19 -11q7 -2 8 10l-20 12','#965234')+line('M'+(x+5)+' '+y+'l16 -9','#ecad5d')+oval(x+3,y+5,6,7,'#ffd397')+oval(x+3,y+5,3,4,'#c0824c')
const lamp=rect(17,5,14,11,'#748486')+rect(11,14,26,25,'#836336')+rect(15,16,18,21,'#ff9c26')+oval(24,28,6,8,'#fff298')+rect(9,11,30,6,'#8dabb1')+rect(9,37,30,6,'#536b79')+line('M24 17v19','#a86725')
const cabin=(wall,roof,door)=>rect(7,16,34,26,wall)+line('M8 22h32M8 28h32M8 34h32','#493222',1)+rect(11,21,11,21,door)+rect(26,22,11,11,'#ffe7a0')+poly('3 15L40 5l5 10-41 5',roof)+line('M7 16L39 8','#ffffff',1.4)
const art=[
cabin('#b5b8ae','#637780','#96552e')+rect(6,2,4,14,'#69625c'),
cabin('#358cc9','#354161','#ed5543'),
iso(5,27,27,9,'#659199','#bce8ec','#498092')+line('M12 28V12q10 -6 11 4','#badbd9',5)+oval(23,22,2,3,'#72eaff'),
rect(8,12,32,29,'#97a6a2')+oval(24,12,16,6,'#75cced')+line('M9 21q16 7 30 0M9 33q16 7 30 0')+poly('18 43L24 29l7 14','#ff8225'),
poly('2 38L23 5l23 33-22 5','#ffebbc')+poly('23 5L24 43 46 38','#d99759')+poly('8 39L20 21 23 43','#543927')+line('M3 37l18 -28','#dc6b36',3),
cabin('#bba868','#d69e44','#514432')+line('M7 14v30M41 14v30M4 34h40','#eac47a',3),
line('M11 19v25M37 19v25M11 33h26','#df9953',5)+rect(7,9,34,17,'#ffc573')+rect(12,13,24,9,'#40505a')+poly('3 8L43 4v5L3 13','#828887'),
line('M11 18v25M36 18v25M18 14v20M42 14v20','#ce8042',5)+iso(3,14,31,8,'#c67538','#ffcb78','#875032')+line('M9 16l28 -6M14 20l27 -6'),
line('M13 44V5h20v8','#d78c49',5)+'<g transform="translate(15 9) scale(.68)">'+lamp+'</g>',
iso(4,16,29,20,'#cd7529','#ffd472','#9e542c')+line('M4 25l10 6 29 -6')+rect(25,24,6,9,'#ffe595'),
[0,9,18].map(d=>iso(3,10+d,30,4,'#a96b39','#ecc085','#7f4d32')).join(''),
[0,1,2,3].map(j=>rot(j*45,oval(24,24,17,12,'none'))).join('')+line('M8 32L21 12M16 38L30 12M24 39L37 18','#edb460',3),
pole(36,'#b97137','#ffd479',23)+poly('20 6L42 16 35 29 13 14','#93a5b4')+poly('42 16L35 29 30 26 38 14','#e5f5ff')+line('M25 10l-4 8','#87583e',4),
lamp,
[0,8,16].map(d=>iso(3,12+d,31,6,'#c18447','#ffe29f','#935632')).join(''),
[0,7,14].map(d=>iso(3,12+d,31,4,'#718295','#d7e8ef','#465a6e')).join(''),
pole(45,'#ad653a','#ffd48b',20)+pole(68,'#c79553','#ffe4aa',23)+line('M19 27l-1 -12','#d69851',4),
poly('4 28L11 15 29 8 40 17 45 32 29 41 10 38','#88969f')+poly('4 28L12 15 29 8 37 17 22 25','#c7d1d3')+poly('22 25L37 17 45 32 29 41','#556575'),
[0,1,2,3,4].map(j=>rot(j*16-32,poly('22 40L19 14 25 3 28 16','#b8cc65'))).join('')+rect(16,28,16,6,'#e6a34b'),
iso(3,26,30,7,'#aa8b71','#fcdbb2','#c49668')+iso(5,17,26,8,'#dac1a5','#fff0d4','#bf967b')+line('M15 16l10 8v6','#e66f56',3),
rot(-22,rect(7,12,30,25,'#be6a38')+rect(16,7,24,26,'#9eabb2')+oval(22,14,3,3,'#47545b')+poly('15 32L39 21 39 32','#ac562e')),
log(9,28)+log(22,31)+log(13,17),
[13,22,31].map((x,j)=>rot(18+j*5,rect(x,6,7,36,'#9fbd43')+line('M'+x+' 16h7m-7 14h7','#efdc8b',3)+oval(x+3.5,6,3.5,2,'#fff09a'))).join('')]
export const icons=art.map(s=>'<svg viewBox="0 0 48 48" xmlns="http://www.w3.org/2000/svg"><g stroke="#30271e" stroke-width="1.7" stroke-linejoin="round" stroke-linecap="round">'+s+'</g></svg>')
