import {test} from 'node:test';
import assert from 'node:assert/strict';
import {suggestForeground,contrastRatio} from '../contrast.mjs';
test('blend suggestions satisfy selected targets without changing already passing colors',()=>{
 for(const [fg,bg,target,threshold] of [['#223344','#222222','normalAA',4.5],['#aaaaaa','#ffffff','normalAAA',7],['#888888','#111111','largeAA',3]]){
  const next=suggestForeground(fg,bg,target);assert.ok(next);assert.ok(contrastRatio(next,bg)>=threshold);assert.equal(suggestForeground(next,bg,target),next);
 }
 assert.equal(suggestForeground('#000000','#ffffff'),'#000000');assert.equal(suggestForeground('#888888','#777777','normalAAA'),null);assert.throws(()=>suggestForeground('#000','#fff','bad'),TypeError);
});
