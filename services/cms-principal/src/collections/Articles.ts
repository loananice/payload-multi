import type { CollectionConfig } from 'payload'

export const Articles: CollectionConfig = {
  slug: 'articles',
  admin: {
    useAsTitle: 'title',
  },
  hooks: {
    afterChange: [
      async ({ doc, operation, req }) => {
        const isSyncRequest = req.headers.get('x-sync-key') === process.env.SYNC_API_KEY
        if (isSyncRequest) return

        try {
          const secondaireUrl = process.env.CMS_SECONDAIRE_URL || 'http://cms-secondaire:3000'
          const apiKey = process.env.SYNC_API_KEY || ''

          const response = await fetch(`${secondaireUrl}/api/sync/articles`, {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json',
              'x-sync-key': apiKey,
            },
            body: JSON.stringify({ operation, doc }),
          })

          if (!response.ok) {
            console.error('[SYNC] Erreur synchronisation:', response.status)
          } else {
            console.log('[SYNC] Article synchronisé vers secondaire:', doc.title)
          }
        } catch (err) {
          console.error('[SYNC] Impossible de joindre cms-secondaire:', err)
        }
      },
    ],
  },
  fields: [
    {
      name: 'title',
      type: 'text',
      required: true,
    },
    {
      name: 'content',
      type: 'textarea',
      required: true,
    },
    {
      name: 'status',
      type: 'select',
      options: ['draft', 'published'],
      defaultValue: 'draft',
    },
  ],
}
