const {createCanvas}=require('@napi-rs/canvas');const fs=require('fs');
const {drawCharacter}=require('../src/character');
const c=createCanvas(1920,1080),x=c.getContext('2d');x.fillStyle='#fff';x.fillRect(0,0,1920,1080);
const list=JSON.parse(process.argv[2]);
list.forEach((o,i)=>drawCharacter(x,Object.assign({x:200+i*(1600/Math.max(1,list.length-1||1)),y:1040,scale:0.6,t:1},o)));
fs.writeFileSync(process.argv[3],c.toBuffer('image/png'));
