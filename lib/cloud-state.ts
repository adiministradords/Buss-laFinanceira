import {experienceSchema} from './experience.ts';
import {z} from 'zod';
import {profileSchema,movementSchema,goalSchema} from './financial-rules.ts';
import {productSchema,saleSchema,saleInputSchema,feedbackSchema,makeSale,CatalogError} from './catalog.ts';

export const cloudStateSchema=z.object({
  profile:profileSchema.nullable().default(null),
  preferences:experienceSchema.default({}),
  movements:z.array(movementSchema).max(10000).default([]),
  goals:z.array(goalSchema).max(1000).default([]),
  products:z.array(productSchema).max(2000).default([]),
  sales:z.array(saleSchema).max(10000).default([]),
  feedback:z.array(feedbackSchema).max(1000).default([]),
  imports:z.array(z.string().uuid()).max(20).default([]),
}).superRefine((state,context)=>{
  for(const [kind,ids] of Object.entries({movements:state.movements.map(x=>x.id),goals:state.goals.map(x=>x.id),products:state.products.map(x=>x.id),sales:state.sales.map(x=>x.input.id)}))
    if(new Set(ids).size!==ids.length)context.addIssue({code:'custom',message:'Há identificadores repetidos em '+kind+'.'});
  // Imported and loaded ledgers must preserve the same sale/receipt invariants as normal writes.
  for(const sale of state.sales){
    if(!state.products.some(p=>p.id===sale.input.productId))context.addIssue({code:'custom',message:'Uma venda está sem seu cadastro de produto.'});
    const expected=makeSale(sale.input,sale.product,sale).movement;
    const actual=state.movements.find(m=>m.id===sale.input.id);
    if(!actual||JSON.stringify(actual)!==JSON.stringify(expected))context.addIssue({code:'custom',message:'Uma venda não corresponde à sua receita vinculada.'});
  }
  for(const movement of state.movements)if(movement.sourceSaleId&&!state.sales.some(s=>s.input.id===movement.sourceSaleId&&movement.id===movement.sourceSaleId))context.addIssue({code:'custom',message:'Receita vinculada sem venda correspondente.'});
});
export type CloudState=z.infer<typeof cloudStateSchema>;
export const emptyCloudState=():CloudState=>cloudStateSchema.parse({});
/** Deterministic mutation. Persisted through an optimistic-lock RPC as a single transaction. */
export function mutateCloudState(raw:unknown,action:string,data:unknown,id?:unknown):CloudState {
  const next=structuredClone(cloudStateSchema.parse(raw));
  const uuid=()=>z.string().uuid().parse(id);
  if(action==='preferences')next.preferences=experienceSchema.parse(data);
  else if(action==='profile')next.profile=profileSchema.parse(data);
  else if(action==='movement'){
    const value=movementSchema.parse(data);
    if(value.sourceSaleId||next.movements.find(m=>m.id===value.id)?.sourceSaleId)throw new CatalogError('Gerencie esta receita em Produtos e vendas.');
    next.movements=[...next.movements.filter(m=>m.id!==value.id),value];
  }else if(action==='goal'){const value=goalSchema.parse(data);next.goals=[...next.goals.filter(g=>g.id!==value.id),value]}
  else if(action==='deleteMovement'){const key=uuid();if(next.movements.find(m=>m.id===key)?.sourceSaleId)throw new CatalogError('Gerencie esta receita em Produtos e vendas.');next.movements=next.movements.filter(m=>m.id!==key)}
  else if(action==='deleteGoal'){const key=uuid();next.goals=next.goals.filter(g=>g.id!==key)}
  else if(action==='product'){const value=productSchema.parse(data);next.products=[...next.products.filter(p=>p.id!==value.id),value]}
  else if(action==='sale'){
    const value=saleInputSchema.parse(data);const product=next.products.find(p=>p.id===value.productId);
    if(!product)throw new CatalogError('Item indisponível.');
    const receipt=next.movements.find(m=>m.id===value.id);
    if(receipt&&receipt.sourceSaleId!==value.id)throw new CatalogError('Venda indisponível.');
    const result=makeSale(value,product,next.sales.find(s=>s.input.id===value.id));
    next.sales=[...next.sales.filter(s=>s.input.id!==value.id),result.sale];next.movements=[...next.movements.filter(m=>m.id!==value.id),result.movement];
  }else if(action==='deleteSale'){const key=uuid();next.sales=next.sales.filter(s=>s.input.id!==key);next.movements=next.movements.filter(m=>m.sourceSaleId!==key)}
  else if(action==='feedback'){const value=feedbackSchema.parse(data);next.feedback=[...next.feedback.filter(f=>f.id!==value.id),value]}
  else if(action==='deleteAccount')return emptyCloudState(); // Financial data only; Auth account remains.
  else throw new CatalogError('Ação desconhecida.');
  return cloudStateSchema.parse(next);
}
