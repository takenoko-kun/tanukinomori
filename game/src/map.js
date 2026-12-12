import {point} from './move.js'
const {sin,cos,PI,abs,hypot}=Math
export const landings=[
 [-2.24,-1.22,1.571],[-3.59,7.279,0],[-2.817,-4.094,0],[-5.12,-4.248,.683],[1.364,.236,-1.126],[2.81,7.711,0],[-1.59,2.166,1.131]]
const $=(x)=>document.getElementById(x)
let north=$('north').getContext('2d')
export function compass(yaw){
 let g=north;g.resetTransform();g.clearRect(0,0,580,88);g.translate(290,58);g.textAlign='center'
 for(let i=-20;i<=20;i++){let dx=(((i*7.5+yaw*180/PI+540)%360)-180)*5.3
 if(abs(dx)>287)continue
 g.globalAlpha=Math.min(1,(287-abs(dx))/85);g.fillStyle='#fffdec'
 g.fillRect(dx-1,0,2,i%6==0?13:5)
 if(i%6==0){g.font='600 22px Arial';g.fillText(['N','NE','E','SE','S','SW','W','NW'][(i/6+8)%8],dx,-12)}}
 g.globalAlpha=1;g.fillStyle='#ffe29a';g.beginPath();g.moveTo(-8,-55);g.lineTo(8,-55);g.lineTo(0,-44);g.fill()
}
