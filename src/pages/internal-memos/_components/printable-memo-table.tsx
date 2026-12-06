import {useEffect, useRef} from 'react'
import {Button, Icon} from 'semantic-ui-react'
import {type IInternalMemo} from 'types/internal-memo.types'
import {useReactToPrint} from 'react-to-print'
import {PrintableInternalMemo} from './internal-memo-printable'
import {useLocalize} from '@/hooks'
import {getUserFullName} from '@/utils/string-utils'
import {formatDate} from '@/utils/time-utils'
import useDepartments from '@/hooks/use-department'

interface IPrintableMemoTableProps {
  memos?: IInternalMemo[]
  departmentOptions: Array<{
    value: string
    text: string
  }>
}

let timer: NodeJS.Timeout

const PrintableMemoTable = ({
  memos,
}: IPrintableMemoTableProps): React.ReactElement => {
  const {localize, lang} = useLocalize()
  const componentRef = useRef(null)
  const handlePrint = useReactToPrint({
    content: () => componentRef.current,
  })

  useEffect(() => {
    return () => {
      clearTimeout(timer)
    }
  })

  return (
    <>
      <Button
        primary
        positive
        size="tiny"
        icon="print"
        className="ms-auto"
        disabled={!memos?.length}
        onClick={handlePrint}
      >
        <Icon name="print" />
        {localize('print')}
      </Button>
    </>
  )
}

export default PrintableMemoTable
