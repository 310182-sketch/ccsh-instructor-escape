import assert from 'node:assert/strict'
import {Matrix4,Color} from 'three'
import {removeExactCopies} from '../src/core/geometry-audit.js'
const item=()=>[new Matrix4(),new Color(0xffcc00)]
const shifted=item(),painted=item()
shifted[0].elements[14]=1e-10
painted[1].set(0xffcc01)
const groups=new Map([['wall',[item(),item(),shifted,painted]],['glass',[item(),item()]]])
assert.equal(removeExactCopies(groups,new Map([['glass',{transparent:true}]])),1)
assert.equal(groups.get('wall').length,3)
assert.equal(groups.get('glass').length,2)
