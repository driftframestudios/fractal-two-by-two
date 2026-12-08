export interface DecisionReading {
  example:string
  name:string
  activities: Record<string,{values:readonly string[];fit:string;url:string}>
  cases: {id:string;name:string;variant:number;readings:Record<string,readonly string[]>}[]
}
export function turnReading(example:string,pair:string,outcome:string):DecisionReading
