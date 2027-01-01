import n5 from './verbs/n5.js'
import n4 from './verbs/n4.js'
import n3 from './verbs/n3.js'
import n2 from './verbs/n2.js'
import n1 from './verbs/n1.js'

const tag = (items, level) => items.map((item) => ({ ...item, level, kind: 'verbs' }))

export default [...tag(n5, 'N5'), ...tag(n4, 'N4'), ...tag(n3, 'N3'), ...tag(n2, 'N2'), ...tag(n1, 'N1')]
