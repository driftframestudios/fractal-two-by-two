// A discrete-event replay uses a virtual clock. No network, sleeps or machine-dependent timing.
const traffic = [
  ['A',0,'North','v3'],['B',1,'North','v3'],['C',2,'South','v3'],['D',3,'North','v4'],
  ['E',4,'West','v3'],['F',105,'North','v4'],['G',175,'North','v4']
]
export function runBurst(o) {
  const arrivals = o.traffic === 'spaced' ? traffic.map(([id,at,group,version],i)=>[id,i*70,group,version]) : traffic
  const concurrency = 2, queueLimit = 1, maxCalls = 2, resultTtl = 120
  const events = [], active = new Set(), waiting = [], cache = new Map(), prefix = new Set(), requests = [], log = []
  const eventsAt = (time,fn)=>events.push({time,fn})
  let now = 0, started = 0, downstream = 0
  const note = s=>log.push(now+' ms · '+s)
  const done = (r,result)=>{if (r.result == null) { r.result=result; r.end=now }}
  function admitJobs() {
    while (active.size < concurrency && waiting.length) {
      const job = waiting.shift()
      if (job.waiters.every(r=>r.result)) continue
      active.add(job)
      started++
      downstream+=maxCalls
      job.start = now
      // A prefix contains public service instructions. It never supplies a completed report.
      const prefixHit = o.reuse === 'prefix' && prefix.has(job.prefixKey)
      const firstDelay=prefixHit ? 5 : 15, totalDelay=prefixHit ? 40 : 50
      job.waiters.filter(r=>!r.result).forEach(r=>{r.start=now})
      note('Started '+job.key+' with two downstream reads'+(prefixHit?' after reusing prefix processing.':'.'))
      eventsAt(now+firstDelay,()=>{
        if (!active.has(job)) return
        job.first=now
        for(const r of job.waiters) if (!r.result) r.first=now
      })
      eventsAt(now+totalDelay,()=>{
        if (!active.delete(job)) return
        // The example has scoped requests. An independent grant check also runs on delivery.
        for(const r of job.waiters) if (!r.result) done(r,r.group === job.group?'Delivered '+job.key:'Delivery withheld')
        if (o.reuse === 'cache') cache.set(job.key,now+resultTtl)
        if (o.reuse === 'prefix') prefix.add(job.prefixKey)
        note('Completed '+job.key+'.')
        admitJobs()
      })
    }
  }
  function detach(r,reason) {
    if (r.result) return
    done(r,reason)
    const job = r.job
    if (job && job.waiters.every(w=>w.result)) {
      if (active.delete(job)) { note('Canceled work with no remaining waiter.'); admitJobs() }
      else if (waiting.includes(job)) waiting.splice(waiting.indexOf(job),1)
    } else if(job) note('Detached '+r.id+'. Other waiters keep their run.')
  }
  for(const [id,at,group,version] of arrivals) eventsAt(at,()=>{
    const key = [group,'read:fees',version].join('/')
    const r={id,at,group,version,key,start:null,first:null,end:null,result:null,joined:false}
    requests.push(r)
    if (o.reuse === 'cache' && (cache.get(key) ?? 0)>now) {
      r.start=r.first=now
      done(r,'Reused completed '+key)
      return
    }
    const shared = o.reuse === 'flight' ? [...active].find(j=>j.key===key) : null
    if (shared) {
      shared.waiters.push(r);r.job=shared;r.start=now;r.joined=true
      if (shared.first != null) r.first=now
      note('Joined '+id+' to active '+key+'.')
    } else {
      if (active.size>=concurrency && waiting.length>=queueLimit) {
        done(r,'Queue full · retry later with backoff')
        return
      }
      const job={key,group,prefixKey:group+'/model-1/system-2',waiters:[r],first:null}
      r.job=job
      waiting.push(job);admitJobs()
    }
    const deadline=o.interrupt === 'deadline' && id==='D'?25:130
    eventsAt(now+deadline,()=>detach(r,'Deadline exceeded'))
    if(o.interrupt === 'cancel' && id==='B') eventsAt(now+4,()=>detach(r,'Waiter canceled'))
  })
  while(events.length) {events.sort((a,b)=>a.time-b.time);const e=events.shift();now=e.time;e.fn()}
  const served=requests.filter(r=>r.result.startsWith('Delivered')||r.result.startsWith('Reused'))
  const failed=requests.filter(r=>!served.includes(r))
  const ms=(t,start)=>t==null ? '—' : (t-start)+' ms'
  return {
    claim:served.length+' of '+requests.length+' scoped reads completed. '+started+' worker operations made '+downstream+' downstream calls.',
    facts:[['Workload',o.traffic==='spaced'?'Seven reads spaced 70 ms apart':'Five arrivals in 5 ms and two later reads'],
      ['Proposed limits','Service owner allows 2 active jobs, 1 queued job and 2 downstream calls per job. Normal caller deadline is 130 ms.'],
      ['Proposed service target','Each accepted read finishes in 65 ms. Confirm against a representative production burst.'],
      ['Observed in the virtual clock',served.filter(r=>r.end-r.at>65).length+' completed reads exceeded 65 ms. '+failed.length+' reads did not complete. Production latency is unmeasured.'],
      ['Reuse key','Grant scope, read operation and effective policy version. A new source revision needs new work. Prefix reuse only skips some prompt processing.']],
    tables:[{caption:'Each time is measured from the individual arrival',columns:['Waiter and scope','Queue delay','First output','End','Result'],rows:requests.map(r=>[r.id+' · '+r.group+' '+r.version,ms(r.start,r.at),ms(r.first,r.at),ms(r.end,r.at),r.result+(r.joined?' · joined in flight':'')])}],
    trace:log,next:'Check the arrival rate and wait distribution with the service owner. Back off when admission fails. A write whose response is lost needs a receipt lookup before retry.',
    observations:requests.map(({id,group,version,key,start,at,first,end,result,joined})=>({id,group,version,key,start,at,first,end,result,joined})),started,downstream
  }
}
