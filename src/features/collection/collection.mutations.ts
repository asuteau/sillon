import { createServerFn } from '@tanstack/react-start'
import { useMutation, useQueryClient } from '@tanstack/react-query'
import { useMatch } from '@tanstack/react-router'

import {
  buildOAuthHeader,
  DISCOGS_API,
  nonce,
  oauthSignature,
} from '#/shared/utils/discogs-oauth'
import { adjustProfileCount } from '#/features/profile/profile.queries'
import { patchBarcodeUserData } from '#/features/scan/scan.queries'

import { getCollection } from './collection.api'
import {
  addCopyToLists,
  collectionListQueryKey,
  collectionValueQueryOptions,
  removeCopyFromLists,
} from './collection.queries'

export const addToCollection = createServerFn({ method: 'POST' })
  .inputValidator((data: { releaseId: number }) => data)
  .handler(async ({ data }) => {
    const { useAppSession } = await import('#/services/session.server')
    const session = await useAppSession()
    const { discogsRequest } = await import('#/services/discogs.server')

    const { accessToken, accessTokenSecret, discogsUsername } = session.data
    if (!accessToken || !accessTokenSecret || !discogsUsername) {
      throw new Error('Not authenticated')
    }

    const consumerKey = process.env.DISCOGS_CONSUMER_KEY!
    const consumerSecret = process.env.DISCOGS_CONSUMER_SECRET!

    const url = `${DISCOGS_API}/users/${discogsUsername}/collection/folders/1/releases/${data.releaseId}`

    const response = await discogsRequest(url, {
      method: 'POST',
      headers: {
        Authorization: buildOAuthHeader({
          oauth_consumer_key: consumerKey,
          oauth_token: accessToken,
          oauth_signature_method: 'PLAINTEXT',
          oauth_signature: oauthSignature(consumerSecret, accessTokenSecret),
          oauth_nonce: nonce(),
          oauth_timestamp: String(Math.floor(Date.now() / 1000)),
        }),
        'User-Agent': 'Sillon/1.0',
        'Content-Type': 'application/json',
      },
    })

    if (!response.ok) {
      throw new Error(`Failed to add to collection: ${response.status}`)
    }

    const json = (await response.json()) as { instance_id: number }
    return { instanceId: json.instance_id }
  })

// Without a Copy, removes the first Copy of the release
interface RemoveFromCollectionInput {
  releaseId: number
  copy?: { instanceId: number; folderId: number }
}

export const removeFromCollection = createServerFn({ method: 'POST' })
  .inputValidator((data: RemoveFromCollectionInput) => data)
  .handler(async ({ data }) => {
    const { useAppSession } = await import('#/services/session.server')
    const session = await useAppSession()
    const { discogsRequest } = await import('#/services/discogs.server')

    const { accessToken, accessTokenSecret, discogsUsername } = session.data
    if (!accessToken || !accessTokenSecret || !discogsUsername) {
      throw new Error('Not authenticated')
    }

    const consumerKey = process.env.DISCOGS_CONSUMER_KEY!
    const consumerSecret = process.env.DISCOGS_CONSUMER_SECRET!

    function makeHeaders() {
      return {
        Authorization: buildOAuthHeader({
          oauth_consumer_key: consumerKey,
          oauth_token: accessToken!,
          oauth_signature_method: 'PLAINTEXT',
          oauth_signature: oauthSignature(consumerSecret, accessTokenSecret),
          oauth_nonce: nonce(),
          oauth_timestamp: String(Math.floor(Date.now() / 1000)),
        }),
        'User-Agent': 'Sillon/1.0',
      }
    }

    async function resolveFirstCopy() {
      const instancesRes = await discogsRequest(
        `${DISCOGS_API}/users/${discogsUsername}/collection/releases/${data.releaseId}`,
        { headers: makeHeaders() },
      )
      if (!instancesRes.ok) {
        throw new Error(
          `Failed to fetch collection instances: ${instancesRes.status}`,
        )
      }
      const instancesJson = (await instancesRes.json()) as {
        releases: Array<{ instance_id: number; folder_id: number }>
      }
      const { instance_id, folder_id } = instancesJson.releases[0]
      return { instanceId: instance_id, folderId: folder_id }
    }

    const { instanceId, folderId } = data.copy ?? (await resolveFirstCopy())

    const deleteRes = await discogsRequest(
      `${DISCOGS_API}/users/${discogsUsername}/collection/folders/${folderId}/releases/${data.releaseId}/instances/${instanceId}`,
      { method: 'DELETE', headers: makeHeaders() },
    )

    if (!deleteRes.ok) {
      throw new Error(`Failed to remove from collection: ${deleteRes.status}`)
    }

    return { instanceId }
  })

export function useAddToCollection() {
  const queryClient = useQueryClient()
  const user = useMatch({ from: '__root__', select: (m) => m.context.user })

  return useMutation({
    mutationFn: async (releaseId: number) => {
      const { instanceId } = await addToCollection({ data: { releaseId } })
      // One read gives the whole new Copy, to patch the lists with
      const newest = await getCollection({
        data: { perPage: 1, sort: 'added', order: 'desc' },
      }).catch(() => null)
      const copy = newest?.releases[0]
      return copy?.instance_id === instanceId ? copy : null
    },
    onSuccess: (copy, releaseId) => {
      patchBarcodeUserData(queryClient, releaseId, { in_collection: true })
      if (user) {
        adjustProfileCount(queryClient, user.username, 'recordCount', 1)
        queryClient.invalidateQueries({
          queryKey: collectionValueQueryOptions(user.username).queryKey,
        })
      }
      if (copy) addCopyToLists(queryClient, copy)
      // The read lagged behind the add: rereading now could miss it again,
      // so the lists refetch on next visit
      else
        queryClient.invalidateQueries({
          queryKey: collectionListQueryKey,
          refetchType: 'none',
        })
    },
  })
}

export function useRemoveFromCollection() {
  const queryClient = useQueryClient()
  const user = useMatch({ from: '__root__', select: (m) => m.context.user })

  return useMutation({
    mutationFn: (data: RemoveFromCollectionInput) =>
      removeFromCollection({ data }),
    onSuccess: ({ instanceId }) => {
      if (user) {
        adjustProfileCount(queryClient, user.username, 'recordCount', -1)
        queryClient.invalidateQueries({
          queryKey: collectionValueQueryOptions(user.username).queryKey,
          refetchType: 'none',
        })
      }
      removeCopyFromLists(queryClient, instanceId)
    },
  })
}
