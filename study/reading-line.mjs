// A changed reading draws from the piece to its explanation. Layout changes only move the endpoints.
export function readingLine(svg) {
  const line = svg.querySelector('path'), anchor = svg.querySelector('circle')
  line.setAttribute('pathLength','1')
  let previous, trace
  return (reading,x,y,path) => {
    anchor.setAttribute('cx',x)
    anchor.setAttribute('cy',y)
    line.setAttribute('d',path)
    if (previous === reading) return
    const first = previous === undefined
    previous = reading
    trace?.cancel()
    if (first || !svg.getClientRects().length || matchMedia('(prefers-reduced-motion: reduce)').matches) return
    trace = line.animate([
      {strokeDasharray:'1 1',strokeDashoffset:'1'},
      {strokeDasharray:'1 1',strokeDashoffset:'0'}
    ],{duration:245,easing:'cubic-bezier(.25,.1,.28,1)'})
  }
}
