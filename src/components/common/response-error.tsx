import {Message} from 'semantic-ui-react'

interface IResponseErrorProps {
  error: {
    errors: Array<{
      field: string
      message: string
    }>
  }
  closable?: boolean
  setError?: React.Dispatch<React.SetStateAction<any>>
}

export default function ResponseError({
  error,
  closable = false,
  setError,
}: IResponseErrorProps): JSX.Element {
  return (
    <Message
      {...(closable
        ? {
            onDismiss: () => {
              if (setError != null) setError(null)
            },
          }
        : {})}
      className="my-4 "
      header="Error"
      error
      list={error?.errors.map(e =>
        e.field ? `${e.field}: ${e.message}` : e.message,
      )}
    />
  )
}
