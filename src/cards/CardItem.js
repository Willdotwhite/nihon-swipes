import { getCategoryLabel } from '../helpers/LevelCategories'

export class CardItem {
  constructor(json) {
    this.kanji = json.kanji
    this.furigana = json.furigana
    this.romaji = json.romaji
    this.meaning = json.meaning
    this.level = json.level
    this.kind = json.kind
  }

  hasKanji = () => this.kanji !== '-'

  getKanjiOrFurigana = () => (this.hasKanji() ? this.kanji : this.furigana)

  getLevelLabel = () => getCategoryLabel(this.level)

  getId = () => `${this.kind}:${this.level}:${this.kanji}:${this.furigana}:${this.meaning}`

  toJSON = () => ({
    kanji: this.kanji,
    furigana: this.furigana,
    romaji: this.romaji,
    meaning: this.meaning,
    level: this.level,
    kind: this.kind
  })

  static fromArray(array) {
    return array.map((json) => new CardItem(json))
  }
}
