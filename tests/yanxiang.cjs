const assert=require('node:assert/strict')
const source=require('esbuild').buildSync({entryPoints:['src/buildings/west/yanxiang.js'],format:'cjs',bundle:true,write:false}).outputFiles[0].text
const m={exports:{}}
new Function('module','exports',source)(m,m.exports)
function bay(k,j){
 const boxes=[]
 m.exports.yanxiangCourt((...b)=>boxes.push(b),0,4.3,k,j)
 assert.ok(boxes.every(b=>b.every(Number.isFinite)&&b.slice(3,6).every(v=>v>0)))
 return boxes
}
for(let j=0;j<9;j++)for(let k=0;k<5;k++)bay(k,j)
const widths=j=>bay(2,j).filter(b=>b[6]===0x637480).map(b=>b[3])
assert.deepEqual(widths(6),[])
assert.ok(widths(5)[0]<widths(4)[0]&&widths(7)[0]<widths(8)[0])
for(const j of [9,10])assert.deepEqual(widths(j),widths(8))
const marker=k=>bay(k,6).some(b=>b[6]===0x35383a)
assert.deepEqual([0,1,2,3,4].map(marker),[false,true,false,false,false])
assert.ok(bay(0,6).some(([,y,,,h])=>y-h/2< -1.055&&y+h/2>2))
