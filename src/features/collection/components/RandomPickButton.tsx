import { useRandomPick } from '#/features/collection/hooks/use-random-pick'
import { GrooveLoader } from '#/shared/components/brand/GrooveLoader'
import { RandomPickIcon } from '#/shared/components/icons/RandomPickIcon'
import { Button } from '#/shared/components/ui/button'
import { RandomPickSpotlight } from './RandomPickSpotlight'

export const RandomPickButton = () => {
  const { record, isPicking, isError, pick, close } = useRandomPick()

  return (
    <div className="relative">
      <Button variant="lacquer" onClick={pick} disabled={isPicking}>
        {isPicking ? <GrooveLoader size={14} /> : <RandomPickIcon />}
        Pick for me
      </Button>
      {isError && !record && (
        <p
          role="alert"
          className="absolute top-full right-0 m-0 mt-1 text-sm whitespace-nowrap text-foreground"
        >
          Couldn't reach Discogs. Try again.
        </p>
      )}

      <RandomPickSpotlight
        record={record}
        isPicking={isPicking}
        isError={isError}
        onPickAgain={pick}
        onClose={close}
      />
    </div>
  )
}
