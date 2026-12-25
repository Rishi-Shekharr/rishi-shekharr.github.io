const assembly = document.querySelector('#assembly')
const toggle = document.querySelector('#animate')
const range = document.querySelector('#scrub')
const robot = document.querySelector('#robot')
const buttons = document.querySelectorAll('[data-video]')
const media = document.querySelectorAll('article video')
const play = video => video.play().catch(() => { video.controls = true })
for (const video of media) {
  video.addEventListener('play', () => {
    for (const other of media) if (other !== video) other.pause()
  })
}
function updatePlay() {
  toggle.querySelector('use').setAttribute('href', assembly.paused ? '#play' : '#pause')
  toggle.setAttribute('aria-label', assembly.paused ? 'Play assembly' : 'Pause assembly')
}
toggle.addEventListener('click', () => {
  if (assembly.paused) {
    if (assembly.ended || range.value === '1000') assembly.currentTime = 0
    play(assembly)
  } else assembly.pause()
})
assembly.addEventListener('play',updatePlay)
assembly.addEventListener('pause',updatePlay)
function progress(n) {
  range.value = n
  range.style.setProperty('--progress', n/10 + '%')
  range.setAttribute('aria-valuetext',Math.round(n/10)+' percent')
}
// Keep the controls in sync even if autoplay started before this script loaded.
if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
  assembly.autoplay = false
  assembly.pause()
}
updatePlay()
progress(0)
assembly.addEventListener('timeupdate', () => {
  if (assembly.duration) progress(Math.round(1000 * assembly.currentTime / assembly.duration))
})
range.addEventListener('input', () => {
  assembly.pause()
  progress(+range.value)
  const seek = () => { assembly.currentTime = Math.min(assembly.duration-.04, assembly.duration*range.value/1000) }
  if (assembly.readyState) seek()
  else {
    assembly.addEventListener('loadedmetadata',seek,{once:true})
    if (assembly.preload === 'none') { assembly.preload = 'auto'; assembly.load() }
  }
})
function showRobot(key) {
  if (!robot.src.endsWith('/'+key+'.mp4')) {
    robot.pause()
    robot.poster = 'assets/'+key+'.jpg'
    robot.src = 'assets/'+key+'.mp4'
    robot.setAttribute('aria-label', key === 'field' ? 'Juggernaut walking and turning on a tiled terrace' : 'Simulated gait of the biped viewed from several angles')
    for (const b of buttons) b.setAttribute('aria-pressed', String(b.dataset.video === key))
  }
  play(robot)
}
for(const b of buttons) b.addEventListener('click', () => showRobot(b.dataset.video))
document.querySelector('#watch').addEventListener('click',e => {
  e.preventDefault()
  showRobot('field')
  robot.scrollIntoView({block:'center'})
  robot.focus({preventScroll:true})
})
const tube = document.querySelector('#tube')
const cokes = document.querySelectorAll('[data-coke]')
const tubeText = {
  clean: 'ANSYS temperature plot of the clean tube. The flame side is warmer along its whole length.',
  coke15: 'ANSYS temperature plot of the tube with 1.5 mm of coke. A warm patch sits over the coke on the flame side.',
  coke30: 'ANSYS temperature plot of the tube with 3 mm of coke. A hot spot sits over the coke on the flame side.'
}
for (const b of cokes) b.addEventListener('click', () => {
  tube.src = 'assets/heater-'+b.dataset.coke+'.webp'
  tube.alt = tubeText[b.dataset.coke]
  for (const other of cokes) other.setAttribute('aria-pressed', String(other === b))
})
const stress = document.querySelector('#stress')
const tubes = document.querySelectorAll('[data-stress]')
const stressText = {
  clean: 'ANSYS von Mises stress on the inner wall of the cut-open clean tube. The stress is even along the flame side.',
  coke30: 'ANSYS von Mises stress on the inner wall of the cut-open tube with 3 mm of coke. Two red bands mark the peak stress at the edges of the coke.'
}
for (const b of tubes) b.addEventListener('click', () => {
  stress.src = 'assets/stress-'+b.dataset.stress+'.webp'
  stress.alt = stressText[b.dataset.stress]
  for (const other of tubes) other.setAttribute('aria-pressed', String(other === b))
})
