/** Plan assignment is server-managed in hosted accounts; local mode is demonstration only. */
export type Plan='gratuito'|'plus';
export const readPlan=(value:unknown):Plan=>value==='plus'?'plus':'gratuito';
export const planLabels:Record<Plan,string>={gratuito:'Gratuito',plus:'Plus'};
