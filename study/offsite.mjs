/** Relative paths and fragment links resolve against the page that owns them. */
export function isOffsite(href, base) {
  try {
    const url = new URL(href,base)
    return ['http:','https:'].includes(url.protocol) && url.origin !== new URL(base).origin
  } catch { return false }
}

export function markOffsiteLinks(root) {
  const mark = a=>a.toggleAttribute('data-offsite',isOffsite(a.getAttribute('href'),a.baseURI))
  const scan = element=>{
    if (element.nodeType !== 1) return
    if (element.matches('a[href]')) mark(element)
    element.querySelectorAll('a[href]').forEach(mark)
  }
  scan(root)
  const observer = new MutationObserver(records=>{
    for (const record of records) {
      if (record.type === 'childList') record.addedNodes.forEach(scan)
      else if (record.target.matches('a')) mark(record.target)
    }
  })
  observer.observe(root,{childList:true,subtree:true,attributes:true,attributeFilter:['href']})
  return ()=>observer.disconnect()
}
