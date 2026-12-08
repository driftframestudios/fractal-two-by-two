// Use the same space between related controls in every appearance.
export const space = Object.freeze([0, 4, 8, 12, 16, 20, 24, 32, 44, 48, 64])
export const roles = {
  dark:     {stage:'#0a1120', panel:'#121f36', ink:'#fffdf8', muted:'#bad0e5', line:'#8399b5', link:'#8af4e4', focus:'#f2ff67'},
  light:    {stage:'#fffaf2', panel:'#fffdf8', ink:'#17345f', muted:'#465977', line:'#62708a', link:'#153dbc', focus:'#17345f'},
  contrast: {stage:'#05090f', panel:'#05090f', ink:'#ffffff', muted:'#ffffff', line:'#ffffff', link:'#ffe887', focus:'#ffe887'}
}
const surfaces = {
  'on-light':'#0a1120', 'on-dark':'#fffdf8', tiffany:'#56d8c9',
  cobalt:'#2855f3', coral:'#ff7a66', gold:'#f2c94c'
}

const spacing = Object.fromEntries(space.map(px => ['s' + px,px / 16 + 'rem']))
export const designTokens = mode => ({...spacing, ...surfaces, ...roles[mode]})

export function applyDesign(root, mode) {
  root.dataset.theme = mode
  for (const [key, value] of Object.entries(designTokens(mode))) root.style.setProperty('--' + key, value)
}
