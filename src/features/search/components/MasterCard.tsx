import { CollectionIcon } from '#/shared/components/icons/CollectionIcon'
import { WantlistIcon } from '#/shared/components/icons/WantlistIcon'

import type { Master } from '../search.model'
import { CoverArt } from '#/shared/components/CoverArt'
import {
  RECORD_ROW_MEDIA_CLASSES,
  RecordRow,
} from '#/shared/components/RecordList'
import { Badge } from '#/shared/components/ui/badge'
import { masterCoverKey } from '#/shared/utils/cover-key'

interface MasterCardProps {
  master: Master
  /** The Discography's artist: no artist line, and the Cover's last-resort credit */
  discographyArtist?: string
  onClick: () => void
}

export const MasterCard = ({
  master,
  discographyArtist,
  onClick,
}: MasterCardProps) => {
  const hasBadges = master.inCollection || master.inWantlist

  return (
    <li>
      <RecordRow
        onClick={onClick}
        media={
          <CoverArt
            coverKey={masterCoverKey(master.id)}
            artist={discographyArtist ?? master.artist}
            // The searched artist's own name last, should the record print another
            credits={
              discographyArtist
                ? [...master.credits, discographyArtist]
                : master.credits
            }
            title={master.title}
            styles={[]}
            className={RECORD_ROW_MEDIA_CLASSES}
          />
        }
        artist={discographyArtist ? undefined : master.artist}
        title={master.title}
        badges={
          hasBadges && (
            <span className="flex shrink-0 items-center gap-1">
              {master.inCollection && (
                <Badge
                  variant="secondary"
                  className="w-5 px-0"
                  title="In your collection"
                >
                  <CollectionIcon className="size-3" />
                </Badge>
              )}
              {master.inWantlist && (
                <Badge
                  variant="secondary"
                  className="w-5 px-0"
                  title="On your wantlist"
                >
                  <WantlistIcon className="size-3" />
                </Badge>
              )}
            </span>
          )
        }
        meta={master.year}
      />
    </li>
  )
}
