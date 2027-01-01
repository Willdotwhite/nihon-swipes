import { BaseCardFace } from './BaseCardFace'
import { Option } from '../Option'

export const FuriganaToKanji = ({ card, randomCard, correctSide, showRomaji, masteryLevel }) => {
  return (
    <>
      <Option side="left" text={correctSide === 'left' ? card.getKanjiOrFurigana() : randomCard.getKanjiOrFurigana()} />
      <BaseCardFace
        main={card.furigana}
        subtitle={showRomaji ? card.romaji : null}
        levelLabel={card.getLevelLabel()}
        masteryLevel={masteryLevel}
      />
      <Option side="right" text={correctSide === 'right' ? card.getKanjiOrFurigana() : randomCard.getKanjiOrFurigana()} />
    </>
  )
}
