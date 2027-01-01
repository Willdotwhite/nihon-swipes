import n5 from './adjectives/n5.js'
import n4 from './adjectives/n4.js'
import n3 from './adjectives/n3.js'
import n2 from './adjectives/n2.js'
import n1 from './adjectives/n1.js'

const tag = (items, level) => items.map((item) => ({ ...item, level, kind: 'adjectives' }))

export default [...tag(n5, 'N5'), ...tag(n4, 'N4'), ...tag(n3, 'N3'), ...tag(n2, 'N2'), ...tag(n1, 'N1')]
