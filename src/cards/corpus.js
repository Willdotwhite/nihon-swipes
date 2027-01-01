import { CardItem } from './CardItem'
import adjectives from './adjectives'
import verbs from './verbs'
import commonBasic from './commonBasic'

export const ALL_WORDS = {
  adjectives: CardItem.fromArray(adjectives),
  verbs: CardItem.fromArray(verbs),
  'common-basic': CardItem.fromArray(commonBasic)
}

export const ALL_CORPUS = [...ALL_WORDS.verbs, ...ALL_WORDS.adjectives, ...ALL_WORDS['common-basic']]

export const CORPUS_BY_LEVEL = ALL_CORPUS.reduce((acc, card) => {
  if (!acc[card.level]) {
    acc[card.level] = []
  }
  acc[card.level].push(card)
  return acc
}, {})
