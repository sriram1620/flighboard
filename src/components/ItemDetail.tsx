import type { Attachment, BoardItem } from '../lib/types'
import { AiPrepPanel } from './AiPrepPanel'
import type { AiSettings } from '../lib/types'
import { Button } from './ui'

interface ItemDetailProps {
  item: BoardItem
  attachments: Attachment[]
  aiSettings: AiSettings
  onDelete: (id: string) => Promise<void>
  onUpload: (itemId: string, file: File) => Promise<void>
  onRemoveAttachment: (attachment: Attachment) => Promise<void>
}

export function ItemDetail({
  item,
  attachments,
  aiSettings,
  onDelete,
  onUpload,
  onRemoveAttachment,
}: ItemDetailProps) {
  return (
    <div className="space-y-3 rounded-lg border border-slate-200 bg-white p-4">
      <div>
        <p className="text-xs uppercase tracking-wide text-slate-500">{item.type}</p>
        <h3 className="text-lg font-semibold text-slate-900">{item.title}</h3>
        <p className="text-sm text-slate-600">{item.organization}</p>
      </div>
      {item.description ? <p className="text-sm text-slate-700">{item.description}</p> : null}
      {item.link ? (
        <a href={item.link} target="_blank" rel="noreferrer" className="text-sm text-indigo-600 hover:underline">
          Open link
        </a>
      ) : null}

      <AiPrepPanel item={item} settings={aiSettings} />

      <div className="space-y-2">
        <p className="text-sm font-medium text-slate-900">Attachments</p>
        <input type="file" onChange={(e) => e.target.files?.[0] && void onUpload(item.id, e.target.files[0])} />
        <ul className="space-y-1">
          {attachments.map((attachment) => (
            <li key={attachment.id} className="flex items-center justify-between text-sm">
              <a href={attachment.url} target="_blank" rel="noreferrer" className="text-indigo-600 hover:underline">
                {attachment.name}
              </a>
              <button className="text-rose-600" type="button" onClick={() => void onRemoveAttachment(attachment)}>
                Remove
              </button>
            </li>
          ))}
        </ul>
      </div>

      <Button className="bg-rose-600 hover:bg-rose-500" onClick={() => void onDelete(item.id)}>
        Delete item
      </Button>
    </div>
  )
}
