import {guideWords as g, tours} from './guide-words.mjs'
import {words} from './copy.mjs'
import {mountCamera} from './guide-camera.mjs'
import {demonstration} from './guide-demo.mjs'

const chapters = tour=>tour.steps.map(step=>({...step,tour}))
const walkthrough = tours.flatMap(chapters)
const firstScene = id => walkthrough.findIndex(step=>step.tour.id===id)
const readingTime = step => step.id==='estimate' ? 11000 : step.turn ? 9500 : 8500

export function mountGuide(root, {capture, restore, receive, matches, propose}) {
  const host = root.querySelector('.guide-shell')
  const camera=mountCamera(root)
  let scenes=walkthrough, demo
  const path=root.ownerDocument.createElement('nav')
  path.className='guide-path'
  path.setAttribute('aria-label',g.path)
  path.hidden=true
  root.querySelector('.scene-book').after(path)
  const find = selector => host.querySelector(selector)
  const control = (id,label,style='') => '<button type="button" data-guide="'+id+'" class="'+style+'">'+label+'</button>'
  const disclosure = (id,label,region) =>
    '<button type="button" class="guide-compact" data-guide="'+id+'" aria-controls="'+region+'" aria-expanded="false">'+label+'</button>'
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
      <div class="guide-actions">${control('start',g.start,'primary')}${disclosure('topics',g.select,'guide-topics')}${control('own',g.takeover)}</div>
      <div id="guide-topics">
        <p>${g.introduction}</p>
        <nav aria-label="${g.questions}">${tours.map(t=>control(t.id,t.question)).join('')}</nav>
        <div class="guide-practice">${control('practice',g.practice)}</div>
        <details><summary>${g.move}</summary><p>${words.guideBody}</p><p>${words.axisHelp}</p></details>
        <div class="guide-links"><a href="learn.html" target="_blank" rel="noopener">${words.learn}</a>
          <a href="https://kindlight.systems/practitioner-probes" target="_blank" rel="noopener noreferrer">${words.source}</a></div>
      </div>
    </div>
    <div class="guide-player" hidden>
      <div class="guide-caption" aria-live="polite" aria-atomic="true">
        <small></small><h2></h2><span class="guide-position"></span><p></p>
      </div>
      <div class="guide-transport">
        <div class="guide-actions">
          ${control('back',g.back)}${control('play',g.play,'primary')}
          ${control('rejoin',g.rejoinShort,'guide-compact')}${control('next',g.forward)}
          ${disclosure('more',g.options,'guide-options')}
          <button type="button" class="guide-compact" data-guide="exit" aria-label="${g.exit}">×</button>
        </div>
        <div class="reading-track" aria-hidden="true"><i></i></div>
        <div id="guide-options">
          <div class="guide-extra">${control('take',g.continueHere)}${control('questions',g.select)}${control('replay',g.replayStep)}</div>
          <label class="guide-seek"><span>${g.playhead}</span><output></output>
            <input type="range" min="1" max="${scenes.length}" step="1" value="1" aria-label="${g.playhead}">
          </label>
          <div class="guide-return"><span></span>${control('adopt',g.adopt)}${control('return',g.restore)}</div>
        </div>
      </div>
    </div>`
  const invitation = find('.invitation'), player = find('.guide-player')
  const scrub = find('input'), caption = find('.guide-caption')
  const command = id=>find('[data-guide="'+id+'"]')
  const resumeButton = command('play')
  const expanded = id => command(id).getAttribute('aria-expanded')==='true'
  const expand = (id,value) => command(id).setAttribute('aria-expanded',String(value))
  // Only the transport row stays at the top once the caption scrolls out of view.
  const transport = find('.guide-transport')
  const observe = new ResizeObserver(()=>{
    if (!transport.offsetWidth) return
    const fold = transport.getBoundingClientRect().top-host.getBoundingClientRect().top
    host.style.setProperty('--caption-height',fold+'px')
    root.style.setProperty('--guide-controls',find('.guide-transport .guide-actions').offsetHeight+'px')
  })
  observe.observe(player)
  let origin, source, index=0, serial=0, playing=false, detached=false, complete=false
  let free=false
  let duration=0, remaining=0, started, timer, progress, ready=false
  const currentStep=()=>scenes[index]
  const active=()=>!host.hidden && !player.hidden
  const focus = el=>el?.focus({preventScroll:true})
  function render() {
    const step=currentStep()
    const progressLabel=g.progress(index+1,scenes.length)
    scrub.max=String(scenes.length)
    scrub.value=String(index+1)
    scrub.setAttribute('aria-valuetext',progressLabel+' · '+step.title)
    find('output').textContent=progressLabel
    find('.guide-position').textContent=progressLabel
    command('rejoin').hidden=!detached
    command('back').disabled=index===0
    command('next').textContent=index===scenes.length-1 ? g.done : (!detached && step.action) || g.forward
    command('next').toggleAttribute('data-turn-action',Boolean(!detached && step.action))
    const returnLabel=demo ? g.actions[demo.source] : g.restore
    command('return').textContent=returnLabel
    command('exit').setAttribute('aria-label',demo ? returnLabel : g.exit)
    command('questions').hidden=command('adopt').hidden=Boolean(demo)
    command('replay').hidden=motion.matches || detached
    host.toggleAttribute('data-scenario',Boolean(step.turn))
    path.hidden=!active() || !step.turn || detached
    for (const [i,button] of [...path.children].entries()) button.setAttribute('aria-current',i===index?'step':'false')
    command('start').textContent=motion.matches ? g.manual : g.start
    command('take').textContent=detached ? g.rejoin : g.continueHere
    command('own').textContent=origin ? g.restore : g.takeover
    resumeButton.hidden=detached || (motion.matches && !complete)
    resumeButton.textContent=complete ? g.restart : playing ? g.pause : remaining < duration ? g.resume : g.play
    find('.guide-return span').textContent=detached ? g.paused : g.demo
    root.classList.toggle('following',active() && !detached)
    root.classList.toggle('guiding',active())
    host.toggleAttribute('data-playing',playing)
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
      if(index+1<scenes.length) go(index+1,{play:true,automatic:true})
      else {stopClock();complete=true;playing=false;render()}
    }
    timer=setTimeout(tick,Math.ceil(remaining))
  }
  function pause() {
    stopClock()
    playing=false
    if (active() && !detached) camera.show(currentStep(),{animate:false})
    render()
  }
  function take(showWorkspace=false) {
    if (!active() || detached) return
    camera.clear()
    detached=true
    free=showWorkspace
    serial++
    pause()
  }
  async function go(next,{play=false,automatic=false,seeking=false}={}) {
    if (!origin) {
      if (host.hidden) source=triggers.find(b=>b.offsetWidth)
      origin=capture()
    }
    const priorFocus=doc.activeElement
    if (!seeking) expand('more',false)
    const own=++serial
    camera.clear()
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
    caption.querySelector('small').textContent=step.tour.question
    caption.querySelector('h2').textContent=step.title
    caption.querySelector('p').textContent=step.caption
    receive(step)
    camera.show(step,{animate:!motion.matches && !seeking && !doc.hidden})
    const priorAvailable=priorFocus?.isConnected && priorFocus.offsetWidth && !priorFocus.disabled
    const landing=resumeButton.offsetWidth ? resumeButton : command('next')
    if (seeking) focus(scrub)
    else if (priorAvailable && (host.contains(priorFocus) || automatic)) focus(priorFocus)
    else focus(landing)
    if (!automatic && !seeking && root.getBoundingClientRect().top < -2) root.scrollIntoView({block:'start'})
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
  function open(showQuestions=false) {
    if (host.hidden) source=triggers.find(b=>b.offsetWidth)
    expand('topics',showQuestions)
    expand('more',false)
    serial++
    pause()
    camera.clear()
    player.hidden=true
    invitation.hidden=false
    host.hidden=false
    render()
    focus(command('areas').offsetWidth ? command('areas') : command('start'))
    if(host.getBoundingClientRect().top<0) host.scrollIntoView({block:'start'})
  }
  function close() {
    const fromReading=Boolean(demo)
    serial++
    camera.clear()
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
    if(fromReading) {
      path.replaceChildren()
      demo=undefined
      scenes=walkthrough
      index=0
      source=undefined
      return
    }
    const opener = source?.offsetWidth ? source : triggers.find(b=>b.offsetWidth)
    opener?.focus()
    opener?.scrollIntoView({block:'nearest'})
  }
  host.addEventListener('click',event=>{
    const id=event.target.closest('button')?.dataset.guide
    if(!id)return
    if(firstScene(id)>=0) go(firstScene(id))
    else if(id==='start') go(0,{play:true})
    else if(id==='practice') go(scenes.findIndex(s=>s.id==='models'))
    else if(id==='replay') go(index)
    else if(id==='topics') expand(id,!expanded(id))
    else if(id==='more') {
      const opening=!expanded(id)
      if (opening && playing) pause()
      expand(id,opening)
      if (host.getBoundingClientRect().top<0) root.scrollIntoView({block:'start'})
    }
    else if(id==='questions') open(true)
    else if(id==='adopt' && propose) {const example=capture();close();propose(example)}
    else if(id==='rejoin' || (id==='take' && detached)) go(index)
    else if(id==='take') {
      expand('more',false)
      take(true)
      if (command('rejoin').offsetWidth) focus(command('rejoin'))
    }
    else if(id==='play') {
      if(complete) go(0,{play:true})
      else if(playing) pause()
      else {expand('more',false);playing=true;render();runClock()}
    }
    else if(id==='back') go(index-1)
    else if(id==='next' && index+1<scenes.length) go(index+1)
    else close()
  })
  scrub.addEventListener('input',()=>go(scrub.valueAsNumber-1,{seeking:true}))
  path.addEventListener('click',e=>{
    const button=e.target.closest('button')
    if(button)go(Number(button.dataset.guideTurn))
  })
  function intervene(e) {
    if (host.hidden || host.contains(e.target) || path.contains(e.target) || e.target.closest('[data-do=guide]')) return
    // A touch can become a page pan or a canceled turn. Wait for a choice, committed turn or edit.
    if (e.type==='click' && !e.target.closest('button,input,select,summary,a,[data-edge]')) return
    if (active()) {
      const step=currentStep()
      if (!detached && e.type==='click' && step.target && e.target.closest(step.target)) {
        // A guided tap performs the same step once. Other choices hand control to the visitor.
        e.preventDefault()
        e.stopPropagation()
        go(index+1)
        return
      }
      take()
    }
    else if (!origin && e.type==='click') {host.hidden=true;render()}
    else if(origin && e.type==='click') {player.hidden=false;invitation.hidden=true;take(true)}
  }
  for(const type of ['decision-turn','input','change','click']) root.addEventListener(type,intervene,true)
  doc.addEventListener('visibilitychange',()=>{if(doc.hidden && active()) pause()})
  window.addEventListener('blur',()=>{if(active()) pause()})
  motion.addEventListener('change',()=>{
    if (host.hidden) return
    const prior=doc.activeElement
    pause()
    if (player.contains(prior) && !prior.offsetWidth) focus(command('next'))
  })
  window.addEventListener('resize',()=>{
    if (active() && !detached) camera.reframe(currentStep())
  })
  return {
    open, close, pause, sample:()=>Boolean(origin),
    question:()=>active()?currentStep().tour.id:'',
    openDemo(request) {
      demo=request
      scenes=chapters(demonstration(request))
      path.replaceChildren()
      for (const [i,step] of scenes.entries()) {
        if (!step.tiles) continue
        const button=doc.createElement('button')
        button.type='button'
        button.dataset.guideTurn=String(i)
        const map=doc.createElement('span')
        map.setAttribute('aria-hidden','true')
        for (const tile of step.tiles) {
          const piece=doc.createElement('i')
          piece.className=tile.tone
          if (tile.selected)piece.textContent='✓'
          map.append(piece)
        }
        button.append(map,step.title)
        path.append(button)
      }
      return go(0,{play:request.play})
    },
    openQuestion(id) {const first=firstScene(id);return first<0?open():go(first)},
    escape() {
      if (host.hidden) return false
      const id=active()?'more':'topics'
      if (expanded(id) && command(id).offsetWidth) {
        expand(id,false)
        focus(command(id))
      } else close()
      return true
    }
  }
}
