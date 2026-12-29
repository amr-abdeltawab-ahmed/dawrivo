import Button from './Button'
import Dialog from './Dialog'

type Props = { open: boolean; text: string; yes: string; no: string; onYes: () => void; onNo: () => void }

/** Asks before something that cannot be undone. The safe answer comes first, so it takes the focus. */
export default function Confirm({ open, text, yes, no, onYes, onNo }: Props) {
  return (
    <Dialog open={open} title="متأكدين؟" onClose={onNo}>
      <p className="m-0 max-w-[30rem] text-[1.1rem] text-balance">{text}</p>
      <Button className="min-h-16 w-64 text-[1.25rem]" onClick={onNo}>
        {no}
      </Button>
      <Button variant="ghost" className="min-h-[3.6rem] w-64" onClick={onYes}>
        {yes}
      </Button>
    </Dialog>
  )
}
