import assert from 'node:assert/strict';
import { test } from 'node:test';
import { isCompactPager, listPageSize, pageCapacity } from '../src/FitPager';

test('pagination fits only whole rows in the observed space',()=>{
  assert.equal(pageCapacity(420,70),6);
  assert.equal(pageCapacity(420,70,42),5);
  assert.equal(pageCapacity(149,72),2);
  assert.equal(pageCapacity(140,160),1);
  assert.equal(pageCapacity(0,160),1);
  assert.equal(pageCapacity(240,160,60),1);
  assert.equal(pageCapacity(300,50,0),6);
});

test('pagination handles invalid and insufficient row dimensions defensively',()=>{
  assert.equal(pageCapacity(50,0),50);
  assert.equal(pageCapacity(-10,90),1);
  assert.equal(pageCapacity(10,90,50),1);
});


test('desktop portfolio capacity uses viewport breakpoint rather than the narrower positions card',()=>{
  const compact=isCompactPager(904,1536,930,true);
  assert.equal(compact,false);
  assert.equal(pageCapacity(428,compact?158:60,34),6);
  assert.ok(pageCapacity(428,60,34)>=3);
  assert.equal(isCompactPager(904,1536,930),true);
  assert.equal(isCompactPager(600,900,930,true),true);
  assert.equal(isCompactPager(340,390,930,true),true);
});

test('a list scrolls if showing controls would leave room for only one row',()=>{
  assert.equal(listPageSize(7,100,40,31),0);
  assert.equal(listPageSize(7,111,40,31),2);
  assert.equal(listPageSize(7,320,40,31),0);
  assert.equal(listPageSize(1,25,40,31),0);
  assert.equal(listPageSize(7,185,70,28,32),0);
});
