import React from 'react'
import {Segment} from './Brief.jsx'
import {Group,Table} from './fields.jsx'
import {captureReport,formats,sectionNames,sectionRows,summaryRows,reportHtml} from './report.mjs'
import {money,paidHours} from './model.mjs'

function download(name,type,contents) {
  const url=URL.createObjectURL(new Blob([contents],{type}))
  const a=document.createElement('a');a.href=url;a.download=name;document.body.append(a);a.click();a.remove()
  window.setTimeout(()=>URL.revokeObjectURL(url),1000)
}
function printReport(report,format) {
  const frame=document.createElement('iframe')
  frame.setAttribute('title','Printable '+formats[format]);frame.setAttribute('aria-hidden','true')
  Object.assign(frame.style,{position:'fixed',width:'1px',height:'1px',border:'0',opacity:'0',pointerEvents:'none'})
  frame.onload=()=>{const win=frame.contentWindow;if(!win)return
    win.addEventListener('afterprint',()=>frame.remove(),{once:true});win.print()
  }
  frame.srcdoc=reportHtml(report,format);document.body.append(frame)
}
const rowTable=(r,evidence=false)=>r.map(x=>[x.setting,x.value,evidence?x.reference+' · '+x.standing:x.reference])
function FieldReading({report,rows=true}) {
  const field=report.fieldEvidence
  if(!field)return null
  return <div className="iw-field-reading">
    {rows && <Table caption={field.title+' · '+field.standing} headers={['Finding','Current value','Conditions or source']}
      rows={rowTable(report.sections.evidence.filter(r=>r.id.startsWith('field-')),true)}/>}
    {field.tables.map((t,n)=><Table key={n} caption={t.caption} headers={t.columns} rows={t.rows}/>)}
  </div>
}
function Matrix({report}) {
  const cols=[...new Set(report.matrix.map(x=>x.column))],rows=[...new Set(report.matrix.map(x=>x.row))]
  const axes=report.context.axes??[]
  if(!cols.length || !rows.length)return <p className="iw-note">Select a cube face to include its intersections.</p>
  return <Table caption={'Accepted matrix · '+(axes[1]?.label??'Row')+' by '+(axes[0]?.label??'column')} headers={[axes[1]?.label??'Row condition',...cols]}
    rows={rows.map(r=>[r,...cols.map(c=>report.matrix.find(x=>x.row===r&&x.column===c)?.outcome??'Open')])}/>
}
export function Report({s,store}) {
  const [mode,setMode]=React.useState('current'),[format,setFormat]=React.useState('briefing'),[section,setSection]=React.useState('decision')
  const [message,setMessage]=React.useState('')
  const live=React.useMemo(()=>captureReport(s),[s.revision,s.context,s.lens,s.work.rate,s.work.pace,s.work.monthly,s.investment])
  const saved=mode==='saved' && s.frozen,report=saved?s.frozen:live
  function capture(){store.save(captureReport(s));setMode('saved');setMessage('Frozen copy saved for this visit. Download it to keep it after leaving.')}
  const exportName='adjustable-decision-r'+report.revision
  function exportFile(type) {
    if(type==='json') download(exportName+'.json','application/json',JSON.stringify(report,null,2))
    else download(exportName+'-'+format+'.html','text/html;charset=utf-8',reportHtml(report,format))
    setMessage(type==='json'?'Exported the captured assumptions and rounded reading.':'Exported a standalone '+formats[format].toLowerCase()+'.')
  }
  return <>
    <div className="iw-report-controls"><button type="button" className="iw-primary" onClick={capture}>{s.frozen?'Replace saved copy with current revision':'Freeze accepted scenario'}</button>
      {s.frozen && <button type="button" onClick={()=>setMode(saved?'current':'saved')}>{saved?'View current scenario':'Open saved briefing'}</button>}</div>
    <p className="iw-note">{saved?'Frozen for this visit':'Current accepted scenario'} · Revision {report.revision}. {s.preview?'The pending preview is separate. ':''}{saved && s.revision!==report.revision?'Live edits belong to revision '+s.revision+'.':''}</p>
    {!saved && <><Table caption="Scenario summary · accepted" headers={['Setting','Current value','Baseline or evidence']} rows={rowTable(summaryRows(report))}/>{report.fieldEvidence && <Group title="Selected finding and trace"><FieldReading report={report}/></Group>}<Group title="Read the accepted matrix"><Matrix report={report}/></Group></>}
    <div className="iw-report-title"><small>{saved?'Frozen handoff':'Handoff preview'} · Accepted revision {report.revision}</small><h4>{report.title}</h4><p>{report.headline}</p></div>
    <Table caption={report.comparison.basis} headers={['Monthly comparison','Baseline','Accepted']} numeric={[1,2]} rows={[
      ['Time checking replies',paidHours(report.comparison.baseline.hours),paidHours(report.comparison.accepted.hours)],
      ['Reply checking labor',money(report.comparison.baseline.cost),money(report.comparison.accepted.cost)]]}/>
    <Segment label="Reading format" value={format} options={Object.entries(formats)} onChange={setFormat}/>
    <div className="iw-field"><label htmlFor="iw-report-section">Reading section</label><select id="iw-report-section" value={section} onChange={e=>setSection(e.target.value)}>
      {Object.entries(sectionNames).map(([id,l])=><option value={id} key={id}>{l}</option>)}</select></div>
    <Table caption={formats[format]+' · '+sectionNames[section]} headers={['Setting','Current value',format==='evidence'?'Evidence and standing':'Baseline or evidence']} rows={rowTable(sectionRows(report,format,section),format==='evidence')}/>
    {section==='evidence' && report.fieldEvidence && <FieldReading report={report} rows={false}/>}
    {format==='report' && section==='decision' && <Matrix report={report}/>}
    {section==='evidence' && report.sources.map(src=><p key={src.url} className="iw-note"><a href={src.url} target="_blank" rel="noreferrer">{src.label}</a> · {src.note}</p>)}
    <Group title="Handoff files and print" open>
      <p>{saved?'These files carry the frozen revision.':'These files capture the current accepted revision.'} JSON keeps editable assumptions alongside their rounded readings. The standalone HTML works offline.</p>
      <div className="iw-actions"><button type="button" onClick={()=>exportFile('json')}>Download JSON</button><button type="button" onClick={()=>exportFile('html')}>Download {formats[format]} HTML</button><button type="button" onClick={()=>printReport(report,format)}>Print {formats[format]}</button></div>
    </Group><p className="iw-note" role="status">{message}</p>
  </>
}
