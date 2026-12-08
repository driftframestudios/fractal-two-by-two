import {topicNames,scenarioIds} from '../field-location.mjs'
import {guideReading,scenarioReading,topicReading,scenarios} from '../field-guide.mjs'

const esc=x=>String(x).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]))
const list=rows=>'<ul>'+rows.map(v=>'<li>'+v+'</li>').join('')+'</ul>'
const terms=rows=>'<dl>'+rows.map(([label,text])=>'<dt>'+esc(label)+'</dt><dd>'+esc(text)+'</dd>').join('')+'</dl>'
const links=rows=>list(rows.map(r=>'<a href="'+esc(r.url)+'" target="_blank" rel="noopener noreferrer">'+esc(r.title)+'</a> · '+esc(r.use)))
const topicIds=Object.keys(topicNames)
const topicLink=id=>'<a href="#field-'+id+'">'+esc(topicNames[id])+'</a>'
const scenarioLink=id=>'<a href="#example-'+id+'">'+esc(scenarios[id].area)+'</a>'
function scenarioSection(id) {
  const s=scenarioReading(id)
  const examples=topicIds.map(topic=>{
    const r=guideReading(id,topic)
    const view='./?view=engineering&amp;topic='+topic+'&amp;example='+id
    return '<details><summary>'+esc(r.topic)+' · '+esc(r.question)+'</summary><div id="'+r.anchor+'">'+
      terms(r.steps)+'<p><strong>Example tools</strong> · '+esc(r.tools)+'</p><p>'+topicLink(topic)+' · <a href="'+view+'">Open this reading in the cube</a></p></div></details>'
  })
  return ['<section id="example-'+id+'"><h3>'+esc(s.area)+' · '+esc(s.action)+'</h3>',
    '<p><strong>'+esc(s.question)+'</strong> '+esc(s.context)+'</p><p>Decision owner · '+esc(s.owner)+'</p>',
    '<p><a href="./?view=engineering&amp;topic=methods&amp;example='+id+'&amp;demo=primary">Show on cube</a> · Follow the decisions for this scenario. <a href="./?view=engineering&amp;topic=methods&amp;example='+id+'&amp;setup=primary">Preview setup and funding</a> to compare policies and adjust the workload.</p>',
    ...examples,'<h4>Practitioner Registry, skill and repository example</h4>',links(s.paths),
    '<h4>Scenario references</h4>',links(s.sources),'<a href="#field-tools">Back to Engineering guide</a></section>'].join('\n')
}
function technicalSection(id) {
  const r=topicReading(id)
  return '<section id="field-'+id+'"><h3>'+esc(r.name)+'</h3>'+terms(r.checks)+
    '<h4>Technical sources</h4>'+links(r.sources)+'<a href="#field-tools">Back to Engineering guide</a></section>'
}
export function staticFieldReading() {
  return ['<h3>Choose a scenario</h3>',list(scenarioIds.map(scenarioLink)),
    '<h3>Explore a technical topic</h3>',list(topicIds.map(topicLink)),
    ...scenarioIds.map(scenarioSection),...topicIds.map(technicalSection)].join('\n')
}
