import { BaseCardFace } from './BaseCardFace'
import { Option } from '../Option'

export const KanjiMeaning = ({ card, randomCard, correctSide, masteryLevel }) => {
  return (
    <>
      <Option side="left" text={correctSide === 'left' ? card.meaning : randomCard.meaning} />
      <BaseCardFace
        main={card.getKanjiOrFurigana()}
        subtitle={card.hasKanji() ? card.furigana : ''}
        levelLabel={card.getLevelLabel()}
        masteryLevel={masteryLevel}
      />
      <Option side="right" text={correctSide === 'right' ? card.meaning : randomCard.meaning} />
    </>
  )
}
