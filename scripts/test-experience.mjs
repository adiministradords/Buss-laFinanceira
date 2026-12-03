import assert from 'node:assert/strict';
import {defaultExperience,experienceSchema} from '../lib/experience.ts';
import {registerLocal,loadLocalData,saveLocalData,logoutLocal,loginLocal,getLocalUser} from '../lib/local-auth.ts';
import {mutateCloudState,emptyCloudState} from '../lib/cloud-state.ts';
import {summary} from '../lib/financial-rules.ts';
const values=new Map();globalThis.localStorage={getItem:k=>values.get(k)??null,setItem:(k,v)=>values.set(k,String(v)),removeItem:k=>values.delete(k)};
const prefs={...defaultExperience(),mode:'detailed',technology:'starting',finance:'starting',education:'fundamental',guidance:'dismissed'};
assert.equal(defaultExperience().mode,'simple');assert.equal(experienceSchema.parse({...prefs,education:'superior',mode:'simple'}).mode,'simple');assert.throws(()=>experienceSchema.parse({...prefs,mode:'invalid'}));
const a=await registerLocal('experience_a','a@example.invalid','LocalTest123','LocalTest123',true);assert.equal(getLocalUser().id,a.id);
const row={id:crypto.randomUUID(),description:'Serviço',amount:10000,type:'income',nature:'operating',category:'Serviços',date:'2026-01-10',due:'2026-01-10',paidDate:'2026-01-10',status:'paid',payment:'Pix',kind:'variable',notes:''};
saveLocalData('movement',row);const before=loadLocalData();saveLocalData('preferences',prefs,{expectedUserId:a.id});assert.deepEqual(loadLocalData().preferences,prefs);assert.deepEqual(loadLocalData().movements,before.movements);
logoutLocal();await loginLocal('a@example.invalid','LocalTest123');assert.deepEqual(loadLocalData().preferences,prefs);
await registerLocal('experience_b','b@example.invalid','LocalTest456','LocalTest456',true);assert.equal(loadLocalData().preferences,undefined);assert.equal(loadLocalData().movements.length,0);assert.throws(()=>saveLocalData('preferences',prefs,{expectedUserId:a.id}),/conta ativa/);
let state=mutateCloudState(emptyCloudState(),'movement',row);const totals=summary(state.movements,0,'2026-01');state=mutateCloudState(state,'preferences',prefs);assert.deepEqual(state.preferences,prefs);assert.deepEqual(summary(state.movements,0,'2026-01'),totals);assert.deepEqual(state.movements,[row]);state=mutateCloudState(state,'profile',{name:'A',business:'Loja',segment:'Serviços',stage:'Início',difficulty:'Caixa',control:'Caderno',objective:'Reserva',balance:0});assert.deepEqual(state.preferences,prefs);
// Session-write failures leave no newly created account behind.
const write=localStorage.setItem;localStorage.setItem=(k,v)=>{if(k==='fineduca.demo.session.v1')throw Error('blocked');write(k,v)};
await assert.rejects(()=>registerLocal('blocked','blocked@example.invalid','LocalTest789','LocalTest789',true),/salvar/);assert(!JSON.parse(values.get('fineduca.demo.users.v1')).some(u=>u.email==='blocked@example.invalid'));localStorage.setItem=write;
console.log('PASS: simple default, optional education without restrictions, local/cloud preference persistence, account isolation, finance preservation, automatic session and registration rollback.');
