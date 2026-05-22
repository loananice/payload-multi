import configPromise from '@payload-config'
import { getPayload } from 'payload'

export const POST = async (request: Request) => {
  const syncKey = request.headers.get('x-sync-key')

  if (syncKey !== process.env.SYNC_API_KEY) {
    return Response.json({ error: 'Unauthorized' }, { status: 401 })
  }

  const payload = await getPayload({ config: configPromise })
  const { operation, doc } = await request.json()

  try {
    if (operation === 'create') {
      await payload.create({
        collection: 'articles',
        data: {
          title: doc.title,
          content: doc.content,
          status: doc.status,
        },
      })
    } else if (operation === 'update') {
      const existing = await payload.find({
        collection: 'articles',
        where: { title: { equals: doc.title } },
      })
      if (existing.docs.length > 0) {
        await payload.update({
          collection: 'articles',
          id: existing.docs[0].id,
          data: {
            title: doc.title,
            content: doc.content,
            status: doc.status,
          },
        })
      } else {
        await payload.create({
          collection: 'articles',
          data: {
            title: doc.title,
            content: doc.content,
            status: doc.status,
          },
        })
      }
    }
    return Response.json({ success: true })
  } catch (err) {
    console.error('[SYNC] Erreur:', err)
    return Response.json({ error: 'Sync failed' }, { status: 500 })
  }
}
