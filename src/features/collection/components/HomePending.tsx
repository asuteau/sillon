import { Page } from '#/shared/components/Page'

import { RandomPickPrompt } from './RandomPickPrompt'
import { RecentAdditions } from './RecentAdditions'

interface HomePendingProps {
  username: string
}

// Home while its first load runs: the loaded page's own skeleton, so the
// strip fades in over the same space
export const HomePending = ({ username }: HomePendingProps) => (
  <Page className="text-center">
    <RecentAdditions records={undefined} username={username} />
    <RandomPickPrompt isPending />
  </Page>
)
