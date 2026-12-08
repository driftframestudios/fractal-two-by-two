interface Activity {
  values:readonly [string,string,string,string,string,string]
  action:string
  probe:string
  record:string
  responsibility:string
}
export interface DecisionReading {
  example:string
  name:string
  activities: Record<string,Activity & {fit:string;url:string}>
  cases: {id:string;name:string;variant:number;readings:Record<string,Activity>}[]
}
export function turnReading(example:string,pair:string,outcome:string):DecisionReading
