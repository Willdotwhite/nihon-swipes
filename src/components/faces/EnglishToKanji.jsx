import { BaseCardFace } from './BaseCardFace'
import { Option } from '../Option'

export const EnglishToKanji = ({ card, randomCard, correctSide, masteryLevel }) => {
  return (
    <>
      <Option side="left" text={correctSide === 'left' ? card.getKanjiOrFurigana() : randomCard.getKanjiOrFurigana()} />
      <BaseCardFace main={card.meaning} subtitle={null} levelLabel={card.getLevelLabel()} masteryLevel={masteryLevel} />
      <Option side="right" text={correctSide === 'right' ? card.getKanjiOrFurigana() : randomCard.getKanjiOrFurigana()} />
    </>
  )
}
