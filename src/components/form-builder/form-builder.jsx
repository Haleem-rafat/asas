import React from 'react'
import FormField from './form-field'

let id = 0

const FormBuilder = () => {
  const [fields, setFields] = React.useState([])
  const [orderUpdated, setOrderUpdated] = React.useState(false)

  const addField = React.useCallback(() => {
    setFields([...fields, {id: id++, type: 'input'}])
  }, [fields])

  const updateField = React.useCallback(
    ({id, data}) => {
      const fieldIndex = fields.findIndex(f => f.id === id)
      if (fieldIndex === -1) return

      const updatedFields = [
        ...fields.slice(0, fieldIndex),
        {id, ...data},
        ...fields.slice(fieldIndex + 1),
      ]

      setFields(updatedFields)
    },
    [fields],
  )

  const changeFieldOrder = React.useCallback(
    ({id, type}) => {
      const fieldIndex = fields.findIndex(f => f.id === id)
      if (fieldIndex === -1) return

      const field = fields[fieldIndex]
      const prevField = fields[fieldIndex - 1]
      const nextField = fields[fieldIndex + 1]

      if (type === 'inc' && nextField) {
        setFields([
          ...fields.slice(0, fieldIndex),
          nextField,
          field,
          ...fields.slice(fieldIndex + 2),
        ])
      } else if (type === 'dec' && prevField) {
        setFields([
          ...fields.slice(0, fieldIndex - 1),
          field,
          prevField,
          ...fields.slice(fieldIndex + 1),
        ])
      }

      setOrderUpdated(p => !p)
    },
    [fields],
  )

  const deleteField = React.useCallback(
    ({id}) => {
      const fieldIndex = fields.findIndex(f => f.id === id)
      if (fieldIndex === -1) return

      setFields([
        ...fields.slice(0, fieldIndex),
        ...fields.slice(fieldIndex + 1),
      ])
    },
    [fields],
  )

  React.useEffect(() => {}, [orderUpdated])

  return (
    <main className="max-w-5xl mx-auto my-5">
      <p className="mb-2">Form builder</p>
      <section className="border border-gray-200 py-4 px-6 rounded-lg">
        <div className="flex gap-2 flex-wrap">
          {fields?.map(f => (
            <FormField
              key={f?.id}
              field={f}
              changeFieldOrder={type => changeFieldOrder({id: f?.id, type})}
              updateField={data =>
                updateField({id: f?.id, data: {...f, ...data}})
              }
              deleteField={() => deleteField({id: f.id})}
            />
          ))}
        </div>

        <button
          className="mt-4 text-xl border-dotted border-2 border-primary text-primary rounded-lg px-8 py-5 transition-all ease-in-out hover:text-white hover:bg-primary"
          onClick={addField}
        >
          +
        </button>
      </section>
    </main>
  )
}

export default FormBuilder
