import type {Recovery} from '../decision/types.ts'

// Only deliberate input guidance can cross from the calculator to a visitor.
export class InputIssue extends TypeError {}
export const costCopy = {
  edit:'We couldn’t preview this edit. Check the value or return to the previous one.',
  apply:'We couldn’t apply this change. Your draft is still available. Try again.',
  update:'We couldn’t update the assumptions. Try again.',
  label:'Edit scenario assumptions'
} as const

export function inputMessage(error:unknown, fallback:string) {
  return error instanceof InputIssue ? error.message : fallback
}

export function rejectedChange(issue:Recovery) {
  return new InputIssue(issue.message + ' ' + issue.next)
}
