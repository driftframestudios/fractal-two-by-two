const title = 'Adjustable 2×2'
const studio = 'Driftframe Studios'
const description = 'Turn the cube to explore where AI fits, who checks the work and what a change could cost.'
export const site = {
  title, studio, description,
  question:'Where would AI help, and who would check its work?',
  origin:'https://driftframestudios.com/',
  image:'adjustable-2x2-preview.png',
  imageAlt:'Adjustable 2×2 shows how task determinism and verification effort shape a decision about human review.',
  pages:{
    'index.html':{path:'',title:title + ' for AI decisions | ' + studio,description},
    'learn.html':{path:'learn.html',title:'Reading the cube | ' + title + ' | ' + studio,
      description:'Read a decision matrix, compare the human effort behind two reply checking speeds and learn how the cube works.'}
  }
}
