const product = 'Adjustable 2×2'
const studio = 'Driftframe Studios'
const title = studio + ' ' + product
const description = 'Turn the cube to explore where AI fits, who checks the work and what a change could cost.'
export const site = {
  title, studio, product, description,
  creator:'Created by Vikrant Varun Kudesia',
  collaboration:'Developed with Codex',
  copyright:'© 2026 ' + studio,
  docs:{label:'Developer docs & glossary',url:'https://driftframestudios.org/'},
  portfolio:[
    ['vik.guru','https://vik.guru/'],['kindlight.systems','https://kindlight.systems/'],
    ['schemas.radiantnull.com','https://schemas.radiantnull.com/'],['GitHub','https://github.com/driftframestudios']
  ],
  question:'Where would AI help, and who would check its work?',
  origin:'https://driftframestudios.com/',
  image:'adjustable-2x2-preview.png',
  imageAlt:title + ' shows how task determinism and verification effort shape a decision about human review.',
  pages:{
    'index.html':{path:'',title,description},
    'learn.html':{path:'learn.html',title:'Reading the cube | ' + title,
      description:'Read the decision matrix and compare engineering methods, tools and evidence across nine scenarios.'}
  }
}
