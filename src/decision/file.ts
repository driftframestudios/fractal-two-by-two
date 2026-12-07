export function downloadText(text: string, name: string, doc: Document = document) {
  const url=URL.createObjectURL(new Blob([text],{type:'application/json'}))
  const a=doc.createElement('a'); a.href=url; a.download=name; doc.body.append(a); a.click(); a.remove()
  setTimeout(()=>URL.revokeObjectURL(url),1000)
}
