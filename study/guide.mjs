import {guideWords as g, tours} from './guide-words.mjs'
import {credit, words} from './copy.mjs'

const scenes = tours.flatMap(tour=>tour.steps.map(step=>({...step,tour})))
const firstScene = id => scenes.findIndex(step=>step.tour.id===id)
const readingTime = step => step.id==='estimate' ? 11000 : 8500

export function mountGuide(root, {capture, restore, receive, matches, propose}) {
  const host = root.querySelector('.guide-shell')
  const find = selector => host.querySelector(selector)
  const control = (id,label,style='') => '<button type="button" data-guide="'+id+'" class="'+style+'">'+label+'</button>'
  const motion = matchMedia('(prefers-reduced-motion: reduce)')
  const doc = host.ownerDocument
  const triggers = [...root.querySelectorAll('[data-do=guide]')]
  host.id='walkthrough'
  host.setAttribute('aria-label',words.guide)
  for (const button of triggers) {
    button.setAttribute('aria-controls',host.id)
    button.setAttribute('aria-expanded','false')
  }
  host.innerHTML = `
    <div class="invitation">
      <div class="guide-heading"><h2>${g.title}</h2>${control('close',g.close)}</div>
      <p>${g.introduction}</p>
      <nav aria-label="${g.questions}">${tours.map(t=>control(t.id,t.question)).join('')}</nav>
      <div class="guide-actions">${control('start',g.start,'primary')}${control('own',g.takeover)}</div>
      <details><summary>${g.move}</summary><p>${words.guideBody}</p><p>${words.axisHelp}</p></details>
      <div class="guide-links"><a href="learn.html" target="_blank" rel="noopener">${words.learn}</a>
        <a href="https://kindlight.systems/practitioner-probes" target="_blank" rel="noopener noreferrer">${words.source}</a></div>
      <p class="credit">${credit}</p>
    </div>
    <div class="guide-player" hidden>
      <div class="guide-caption" aria-live="polite" aria-atomic="true">
        <small></small><h2></h2><p></p>
      </div>
      <div class="guide-transport">
        <div class="guide-actions">
          ${control('back',g.back)}${control('play',g.play,'primary')}${control('next',g.forward)}
          ${control('take',g.continueHere)}${control('questions',g.select)}
        </div>
        <label class="guide-seek"><span>${g.playhead}</span><output></output>
          <input type="range" min="1" max="${scenes.length}" step="1" value="1" aria-label="${g.playhead}">
        </label>
        <div class="reading-track" aria-hidden="true"><i></i></div>
        <div class="guide-return"><span></span>${control('adopt',g.adopt)}${control('return',g.restore)}</div>
      </div>
    </div>`
  const invitation = find('.invitation'), player = find('.guide-player')
  const scrub = find('input'), caption = find('.guide-caption')
  const command = id=>find('[data-guide="'+id+'"]')
  const resumeButton = command('play')
  let origin, source, index=0, serial=0, playing=false, detached=false, complete=false
  let free=false
  let duration=0, remaining=0, started, timer, progress, ready=false
  const currentStep=()=>scenes[index]
  const active=()=>!host.hidden && !player.hidden
  const focus = el=>el?.focus({preventScroll:true})
  function render() {
    const step=currentStep()
    const progressLabel=g.progress(index+1,scenes.length)
    scrub.value=String(index+1)
    scrub.setAttribute('aria-valuetext',progressLabel+' · '+step.title)
    find('output').textContent=progressLabel
    command('back').disabled=index===0
    command('next').textContent=index===scenes.length-1 ? g.done : g.forward
    command('start').textContent=motion.matches ? g.manual : g.start
    command('take').textContent=detached ? g.rejoin : g.continueHere
    command('own').textContent=origin ? g.restore : g.takeover
    resumeButton.hidden=detached || (motion.matches && !complete)
    resumeButton.textContent=complete ? g.restart : playing ? g.pause : remaining < duration ? g.resume : g.play
    find('.guide-return span').textContent=detached ? g.paused : g.demo
    root.classList.toggle('following',active() && !detached)
    root.classList.toggle('guiding',active())
    root.classList.toggle('tour-layout',active() && !free)
    host.dataset.step=step.id
    for (const trigger of triggers) trigger.setAttribute('aria-expanded',String(!host.hidden))
  }
  function stopClock() {
    if (started!=null) remaining=Math.max(0,remaining-(performance.now()-started))
    started=undefined
    clearTimeout(timer)
    progress?.cancel()
    progress=undefined
    find('.reading-track i').style.transform='scaleX('+(duration ? 1-remaining/duration : 0)+')'
  }
  function runClock() {
    if (!ready || !playing || started!=null || detached || doc.hidden || motion.matches) return
    const own=serial
    started=performance.now()
    progress=find('.reading-track i').animate(
      [{transform:'scaleX('+(1-remaining/duration)+')'},{transform:'scaleX(1)'}],
      {duration:remaining,fill:'forwards'})
    function tick() {
      if (own!==serial || started==null || !playing || detached) return
      const delay=remaining-(performance.now()-started)
      if(delay>0) {timer=setTimeout(tick,Math.ceil(delay));return}
      if(index+1<scenes.length) go(index+1,true)
      else {stopClock();complete=true;playing=false;render()}
    }
    timer=setTimeout(tick,Math.ceil(remaining))
  }
  function pause() {
    stopClock()
    playing=false
    render()
  }
  function take(expand=false) {
    if (!active() || detached) return
    detached=true
    free=expand
    serial++
    pause()
  }
  async function go(next,play=false) {
    if (!origin) origin=capture()
    const own=++serial
    stopClock()
    index=Math.max(0,Math.min(next,scenes.length-1))
    const step=currentStep()
    duration=remaining=readingTime(step)
    ready=complete=detached=free=false
    playing=play && !motion.matches && !doc.hidden
    invitation.hidden=true
    player.hidden=false
    host.hidden=false
    find('.reading-track i').style.transform='scaleX(0)'
    render()
    const priorFocus=host.contains(doc.activeElement) ? doc.activeElement : null
    caption.querySelector('small').textContent=step.tour.question
    caption.querySelector('h2').textContent=step.title
    caption.querySelector('p').textContent=step.caption
    receive(step)
    const target=priorFocus?.offsetWidth && !priorFocus.disabled ? priorFocus : scrub
    focus(target)
    if (host.getBoundingClientRect().top < -2) host.scrollIntoView({block:'start'})
    // A late completion belongs to the command that requested that exact scene.
    await new Promise(resolve=>requestAnimationFrame(resolve))
    if(own!==serial) return
    const moves=root.querySelector('.scene-book').getAnimations({subtree:true})
      .filter(a=>a.playState==='running' && Number.isFinite(a.effect?.getComputedTiming().endTime))
    await Promise.allSettled([doc.fonts.ready,...moves.map(a=>a.finished)])
    if(own!==serial) return
    if(!matches(step)) {take();caption.querySelector('p').textContent=g.unavailable;return}
    ready=true
    runClock()
  }
  function open() {
    if (host.hidden) source=triggers.find(b=>b.offsetWidth)
    serial++
    pause()
    player.hidden=true
    invitation.hidden=false
    host.hidden=false
    render()
    focus(command('areas'))
    if(host.getBoundingClientRect().top<0) host.scrollIntoView({block:'start'})
  }
  function close() {
    serial++
    stopClock()
    playing=detached=ready=false
    host.hidden=true
    render()
    if(origin) {
      const saved=origin
      origin=undefined
      restore(saved)
      root.querySelector('[role=status]').textContent=g.restored
    }
    const opener = source?.offsetWidth ? source : triggers.find(b=>b.offsetWidth)
    opener?.focus()
    opener?.scrollIntoView({block:'nearest'})
  }
  host.addEventListener('click',event=>{
    const id=event.target.closest('button')?.dataset.guide
    if(!id)return
    if(firstScene(id)>=0) go(firstScene(id))
    else if(id==='start') go(0,true)
    else if(id==='questions') open()
    else if(id==='adopt' && propose) {const example=capture();close();propose(example)}
    else if(id==='take') detached ? go(index) : take(true)
    else if(id==='play') {
      if(complete) go(0,true)
      else if(playing) pause()
      else {playing=true;render();runClock()}
    }
    else if(id==='back') go(index-1)
    else if(id==='next' && index+1<scenes.length) go(index+1)
    else close()
  })
  scrub.addEventListener('input',()=>go(scrub.valueAsNumber-1))
  function intervene(e) {
    if (host.hidden || host.contains(e.target) || e.target.closest('[data-do=guide],[data-copy-view]')) return
    if (e.type==='keydown' && ['Escape','Tab','Shift','Control','Alt','Meta'].includes(e.key)) return
    if (active()) take()
    else if (!origin && e.type==='click') {host.hidden=true;render()}
    else if(origin && e.type==='click') {player.hidden=false;invitation.hidden=true;take(true)}
  }
  for(const type of ['pointerdown','keydown','input','click']) root.addEventListener(type,intervene,true)
  doc.addEventListener('visibilitychange',()=>{if(doc.hidden && playing) pause()})
  window.addEventListener('blur',()=>{if(playing) pause()})
  motion.addEventListener('change',()=>{if(!host.hidden)pause()})
  return {
    open, close, pause, sample:()=>Boolean(origin),
    question:()=>active()?currentStep().tour.id:'',
    openQuestion(id) {const first=firstScene(id);return first<0?open():go(first,false)},
    escape() {if (host.hidden) return false;close();return true}
  }
}
