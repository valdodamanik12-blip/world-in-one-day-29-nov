// world-in-one-day-29-nov — deterministic 1024x1024 PNG, stdlib only.
import { deflateSync } from "node:zlib";
import { writeFileSync, mkdirSync } from "node:fs";
import { join } from "node:path";

const W = 1024, H = 1024;
const px = new Uint8Array(W * H * 3);
function set(x, y, c) {
  x |= 0; y |= 0;
  if (x < 0 || y < 0 || x >= W || y >= H) return;
  const i = (y * W + x) * 3;
  px[i] = c[0]; px[i + 1] = c[1]; px[i + 2] = c[2];
}
function rect(x, y, w, h, c) { for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) set(x + i, y + j, c); }
function border(x, y, w, h, c, t) { rect(x, y, w, t, c); rect(x, y + h - t, w, t, c); rect(x, y, t, h, c); rect(x + w - t, y, t, h, c); }
function circle(cx, cy, r, c) { for (let y = -r; y <= r; y++) for (let x = -r; x <= r; x++) if (x * x + y * y <= r * r) set(cx + x, cy + y, c); }
function line(x0, y0, x1, y1, c, t) {
  const steps = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0), 1);
  for (let s = 0; s <= steps; s++) {
    const x = Math.round(x0 + (x1 - x0) * s / steps), y = Math.round(y0 + (y1 - y0) * s / steps);
    rect(x - (t >> 1), y - (t >> 1), t, t, c);
  }
}

// 5x7 bitmap font
const F = {
A:["01110","10001","10001","11111","10001","10001","10001"],B:["11110","10001","10001","11110","10001","10001","11110"],
C:["01110","10001","10000","10000","10000","10001","01110"],D:["11100","10010","10001","10001","10001","10010","11100"],
E:["11111","10000","10000","11110","10000","10000","11111"],F:["11111","10000","10000","11110","10000","10000","10000"],
G:["01110","10001","10000","10111","10001","10001","01111"],H:["10001","10001","10001","11111","10001","10001","10001"],
I:["01110","00100","00100","00100","00100","00100","01110"],J:["00111","00010","00010","00010","00010","10010","01100"],
K:["10001","10010","10100","11000","10100","10010","10001"],L:["10000","10000","10000","10000","10000","10000","11111"],
M:["10001","11011","10101","10101","10001","10001","10001"],N:["10001","11001","10101","10011","10001","10001","10001"],
O:["01110","10001","10001","10001","10001","10001","01110"],P:["11110","10001","10001","11110","10000","10000","10000"],
Q:["01110","10001","10001","10001","10101","10010","01101"],R:["11110","10001","10001","11110","10100","10010","10001"],
S:["01111","10000","10000","01110","00001","00001","11110"],T:["11111","00100","00100","00100","00100","00100","00100"],
U:["10001","10001","10001","10001","10001","10001","01110"],V:["10001","10001","10001","10001","10001","01010","00100"],
W:["10001","10001","10001","10101","10101","11011","10001"],X:["10001","01010","00100","00100","00100","01010","10001"],
Y:["10001","01010","00100","00100","00100","00100","00100"],Z:["11111","00001","00010","00100","01000","10000","11111"],
"0":["01110","10001","10011","10101","11001","10001","01110"],"1":["00100","01100","00100","00100","00100","00100","01110"],
"2":["01110","10001","00001","00110","01000","10000","11111"],"3":["11110","00001","00001","01110","00001","00001","11110"],
"4":["00010","00110","01010","10010","11111","00010","00010"],"5":["11111","10000","11110","00001","00001","10001","01110"],
"6":["00110","01000","10000","11110","10001","10001","01110"],"7":["11111","00001","00010","00100","01000","01000","01000"],
"8":["01110","10001","10001","01110","10001","10001","01110"],"9":["01110","10001","10001","01111","00001","00010","01100"],
" ":["00000","00000","00000","00000","00000","00000","00000"],".":["00000","00000","00000","00000","00000","01100","01100"],
",":["00000","00000","00000","00000","01100","00100","01000"],"'":["00100","00100","01000","00000","00000","00000","00000"],
"-":["00000","00000","00000","01110","00000","00000","00000"],"+":["00000","00100","00100","01110","00100","00100","00000"],
":":["00000","01100","01100","00000","01100","01100","00000"],
};
function textW(s, sc) { return s.length * 6 * sc - sc; }
function text(x, y, s, sc, c) {
  s = s.toUpperCase();
  let cx = x;
  for (const ch of s) {
    const g = F[ch] || F[" "];
    for (let r = 0; r < 7; r++) for (let col = 0; col < 5; col++)
      if (g[r][col] === "1") rect(cx + col * sc, y + r * sc, sc, sc, c);
    cx += 6 * sc;
  }
}
function textC(y, s, sc, c) { text(Math.round((W - textW(s, sc)) / 2), y, s, sc, c); }

const BG=[13,17,23], PAPER=[22,28,36], INK=[245,240,230], MUT=[170,180,190];
const RED=[224,64,54], YEL=[240,180,40], BLU=[70,150,230], GRN=[60,190,120], ORG=[240,130,50], PUR=[170,110,230];

rect(0,0,W,H,BG);
rect(0,0,W,118,[180,30,28]);
textC(18,"THE WORLD IN ONE DAY",7,INK);
textC(82,"SUNDAY 29 NOVEMBER 2026",3,[255,220,120]);

function panel(x,y,w,h,accent){ rect(x,y,w,h,PAPER); border(x,y,w,h,accent,4); rect(x,y,w,8,accent); }
function label(x,y,s,c){ text(x,y,s,3,c); }

// LEAD
panel(24,132,976,252,RED);
label(48,156,"1  SPAIN  -  LEAD STORY",RED);
text(48,192,"SPAIN VOTES OUT",6,INK);
text(48,246,"THE SOCIALISTS",6,INK);
text(48,306,"PP + VOX WIN A MAJORITY",3,YEL);
text(48,336,"SANCHEZ CONCEDES DEFEAT",3,MUT);
// ballot box icon
rect(800,200,150,110,[230,225,210]); rect(830,182,90,22,[230,225,210]);
rect(842,192,66,8,BG); rect(852,222,46,58,RED); text(862,237,"X",4,INK);
line(815,330,935,330,YEL,6);

// small panels
function small(x,y,num,place,head,sub,accent){
  panel(x,y,480,180,accent);
  label(x+20,y+16,num+"  "+place,accent);
  text(x+20,y+46,head[0],4,INK);
  if(head[1]) text(x+20,y+82,head[1],4,INK);
  text(x+20,y+120,sub[0],3,MUT);
  if(sub[1]) text(x+20,y+148,sub[1],3,MUT);
}
small(24,400,2,"ISRAEL",["UNITY TALKS","COLLAPSE"],["NETANYAHU-EISENKOT END","WITHOUT A DEAL"],PUR);
small(520,400,3,"ALASKA",["7.4 QUAKE OFF","ALASKA"],["TSUNAMI WARNING LIFTED","WITHIN TWO HOURS"],BLU);
small(24,596,4,"CRETE",["2,000 MIGRANTS","REACH CRETE BY BOAT"],["GREECE'S HARDEST INFLUX","OF THE YEAR"],GRN);
small(520,596,5,"THE HAGUE",["DUTERTE ICC","TRIAL TO OPEN"],["VICTIMS' FAMILIES SEEK","JUSTICE"],ORG);

// RUGBY full width
panel(24,792,976,176,YEL);
label(48,816,"6  RUGBY  -  NATIONS CHAMPIONSHIP",YEL);
text(48,852,"FRANCE STUN SOUTH AFRICA 40-34",4,INK);
text(48,898,"LAST-PLAY TRY WINS THE NATIONS CHAMPIONSHIP",3,MUT);
// ball
circle(880,905,30,[150,90,40]); line(862,887,898,923,INK,3); line(862,923,898,887,INK,3);

textC(984,"SIX STORIES  -  ONE IMAGE",2,MUT);

// PNG encode
function crc32(buf){ let t=[]; for(let n=0;n<256;n++){let c=n; for(let k=0;k<8;k++) c=c&1?0xEDB88320^(c>>>1):c>>>1; t[n]=c>>>0;} let c=0xFFFFFFFF; for(const b of buf) c=t[(c^b)&255]^(c>>>8); return (c^0xFFFFFFFF)>>>0; }
function chunk(type,data){ const len=Buffer.alloc(4); len.writeUInt32BE(data.length); const td=Buffer.concat([Buffer.from(type),data]); const crc=Buffer.alloc(4); crc.writeUInt32BE(crc32(td)); return Buffer.concat([len,td,crc]); }
const raw=Buffer.alloc(H*(1+W*3));
for(let y=0;y<H;y++){ raw[y*(1+W*3)]=0; Buffer.from(px.buffer,y*W*3,W*3).copy(raw,y*(1+W*3)+1); }
const ihdr=Buffer.alloc(13); ihdr.writeUInt32BE(W,0); ihdr.writeUInt32BE(H,4); ihdr[8]=8; ihdr[9]=2;
const png=Buffer.concat([Buffer.from([137,80,78,71,13,10,26,10]),chunk("IHDR",ihdr),chunk("IDAT",deflateSync(raw,{level:9})),chunk("IEND",Buffer.alloc(0))]);
const outDir=process.env.MAKEFUN_OUTPUT_DIR||"out";
mkdirSync(outDir,{recursive:true});
writeFileSync(join(outDir,"entry.png"),png);
console.log("wrote",join(outDir,"entry.png"),png.length,"bytes");
