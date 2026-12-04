import Dialog from '@/components/ui/Dialog'
import Input from '@/components/ui/Input'
import Button from '@/components/ui/Button'

interface EditProfileDialogProps {
  open: boolean
  onClose: () => void
}

export default function EditProfileDialog({
  open,
  onClose,
}: EditProfileDialogProps) {
  return (
    <Dialog
      open={open}
      onClose={onClose}
      title="Edit Profile"
      footer={
        <>
          <Button variant="secondary" onClick={onClose}>
            Cancel
          </Button>
          <Button variant="primary">
            Save Changes
          </Button>
        </>
      }
    >
      <div className="flex flex-col gap-4">
        <Input label="Name" placeholder="Enter your name" />
        <Input
          label="Bio"
          placeholder="Enter your bio"
          multiline
        />
        <Input label="Location" placeholder="Where you are at" />
        <Input label="Website" placeholder="Your personal website" />
      </div>
    </Dialog>
  )
}