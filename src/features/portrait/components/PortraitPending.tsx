import { Page } from '#/shared/components/Page'

import { PortraitFigures } from './PortraitFigures'
import { PortraitHeldSections } from './PortraitHeldSections'
import { PortraitTitle } from './PortraitPage'

// The Portrait while its profile loads: title, figures and sections held
export const PortraitPending = () => (
  <Page>
    <PortraitTitle />
    <PortraitFigures
      recordCount={undefined}
      estimatedValue={undefined}
      valueRange={undefined}
    />
    <PortraitHeldSections readout={null} />
  </Page>
)
