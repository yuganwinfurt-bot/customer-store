import test from 'node:test'
import assert from 'node:assert/strict'
import {preferredVersion,canonicalPath,versionDestination} from '../src/utils/storeNavigation.js'
const data=new Map();globalThis.localStorage={getItem:k=>data.get(k)||null,setItem:(k,v)=>data.set(k,v)}
globalThis.window={location:{origin:'http://127.0.0.1:36173'},matchMedia:()=>({matches:false})}
test('device default and explicit preference do not fight each other',()=>{assert.equal(preferredVersion(),'pc');window.matchMedia=()=>({matches:true});assert.equal(preferredVersion(),'mini');localStorage.setItem('store.display-version','pc');assert.equal(preferredVersion(),'pc')})
test('manual version change maps business page and preserves order/after-sale filters',()=>{const mini=versionDestination({path:'/orders',query:{status:'paid'}},'mini');assert.deepEqual(mini,{path:'/mini-store/orders',query:{status:'paid'},hash:''});assert.equal(versionDestination({path:'/mini-store/products/300',query:{from:'orders'}},'pc').path,'/products/300');assert.equal(canonicalPath('/manager/messages'),'/messages')})
test('switching login views cannot introduce external or unbounded next paths',()=>{for(const next of ['//example.com','https://example.com','/\\evil'])assert.equal(versionDestination({path:'/login',query:{next}},'mini').query.next,undefined);let next='/orders';for(let i=0;i<30;i++)next='/login?next='+encodeURIComponent(next);const result=versionDestination({path:'/login',query:{next}},'mini');assert.ok(JSON.stringify(result).length<12000)})

test('new PC account and category routes map to the existing mini tabs',()=>{
 assert.equal(versionDestination({path:'/account',query:{}},'mini').query.tab,'profile')
 assert.equal(versionDestination({path:'/mini-store',query:{tab:'profile'}},'pc').path,'/account')
 assert.equal(versionDestination({path:'/categories',query:{category:'真实分类'}},'mini').query.category,'真实分类')
})
