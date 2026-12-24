import assert from 'node:assert/strict'
import {surfaceGrid} from '../src/core/surfaces.js'
const g=surfaceGrid(1e-6)
g.add(1,-8,0,-4,4,(x,z)=>x+z)
g.add(1,0,4,-4,4,9)
g.add(-1,-8,0,-4,4,-3.1)
assert.equal(g.at(1,0,0),0)
assert.equal(g.at(1,-8.0000001,4),-8.0000001+4)
assert.equal(g.at(1,.01,0),9)
assert.equal(g.at(-1,-4,0),-3.1)
assert.equal(g.at(2,-4,0),undefined)
assert.equal(g.at(1,-8.01,0),undefined)
