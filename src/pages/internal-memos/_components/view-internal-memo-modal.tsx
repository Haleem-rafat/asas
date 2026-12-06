import AnimatedModal from 'components/common/animated-modal'
import Avatar from 'components/sidebar/avatar'
import {Button, Icon, Modal} from 'semantic-ui-react'
import {useRef, useState} from 'react'
import {MainTooltip} from 'components/UI'
import {RiEyeFill} from 'react-icons/ri'
import {type IInternalMemo} from 'types/internal-memo.types'
import {useReactToPrint} from 'react-to-print'
import PrintableMemoTable from './printable-memo-table'
import {PrintableInternalMemo} from './internal-memo-printable'
import {formatDate} from '@/utils/time-utils'
import {useLocalize} from '@/hooks'
import useDepartments from '@/hooks/use-department'
import logo from '@/assets/images/smh-logo.svg'
interface IViewInternalMemoModalProps {
  memo: IInternalMemo
}
const ViewInternalMemoModal = ({
  memo,
}: IViewInternalMemoModalProps): React.ReactElement => {
  const {localize} = useLocalize()
  const componentRef = useRef(null)
  const handlePrint = useReactToPrint({
    content: () => componentRef.current,
  })
  const [isShowDetails, setShowDetails] = useState<boolean>(false)

  const {
    departmentOptions,
    loadingDepartments,
    errorGettingDepartments,
    isErrorGettingDepartments,
  } = useDepartments()

  return (
    <>
      <MainTooltip
        tip={localize('view')}
        trigger={
          <Button
            basic
            size="mini"
            className="p-3"
            onClick={() => {
              setShowDetails(true)
            }}
          >
            <RiEyeFill size="16" />
          </Button>
        }
      />
      <AnimatedModal
        size="small"
        isOpen={isShowDetails}
        onClose={() => {
          setShowDetails(false)
        }}
        centered
      >
        <Modal.Content>
          <div className="hidden">
            <PrintableInternalMemo
              departmentOptions={departmentOptions}
              loadingDepartments={loadingDepartments}
              memo={memo}
              ref={componentRef}
            />
          </div>
          <div className="p-4">
            <div className="flex flex-col gap-4 [&_*]:text-start">
              <h2 className="text-2xl font-bold">{memo?.title}</h2>
              <div>
                <h3 className="mb-2 text-start text-lg font-bold text-primary">
                  {localize('from')} :
                </h3>
                <p className="text-slate-800">{memo?.from}</p>
              </div>
              <div>
                <h3 className="mb-2 text-start text-lg font-bold text-primary">
                  {localize('referenceNumber')} :
                </h3>
                <p className="text-slate-800">{memo?.referenceNumber}</p>
              </div>
              <div>
                <h3 className="mb-2 text-start text-lg font-bold text-primary">
                  {localize('date')} :
                </h3>
                <p className="text-slate-800">{formatDate(memo?.date)}</p>
              </div>

              <div>
                <h3 className="mb-2 text-start text-lg font-bold text-primary">
                  {localize('departments')}:
                </h3>
                <div className="flex flex-row flex-wrap items-center justify-start gap-4">
                  {(loadingDepartments && (
                    <>
                      <div className="h-10 w-36 animate-pulse rounded-lg border border-slate-200 bg-slate-200" />
                      <div className="h-10 w-36 animate-pulse rounded-lg border border-slate-200 bg-slate-200" />
                      <div className="h-10 w-36 animate-pulse rounded-lg border border-slate-200 bg-slate-200" />
                    </>
                  )) ||
                    memo?.departments?.map((department, index) => {
                      const _department = departmentOptions?.find(
                        ({value}) => value === department,
                      )
                      if (_department == null) return null

                      return (
                        <div
                          key={department}
                          className="flex flex-row gap-4 rounded-lg px-3 py-2 ring-1 ring-slate-300"
                        >
                          {_department.text ?? '- - -'}
                        </div>
                      )
                    })}
                </div>
              </div>
              <div>
                <h3 className="mb-2 text-start text-lg font-bold text-primary">
                  {localize('to')} :
                </h3>
                <div className="flex flex-row flex-wrap items-center justify-start gap-4">
                  {memo?.to?.map((person, index) => (
                    <div
                      key={person._id}
                      className="flex flex-row gap-4 rounded-lg px-3 py-2 ring-1 ring-slate-300"
                    >
                      <Avatar
                        invert
                        user={person}
                        size="small"
                        className="flex-shrink-0"
                      />
                    </div>
                  ))}
                </div>
              </div>
              <div>
                <h3 className="mb-2 text-start text-lg font-bold text-primary">
                  {localize('content')}:
                </h3>
                <p className="mb-4 rounded p-2 text-gray-700 ring-1 ring-primary-lighter">
                  {memo?.content}
                </p>
              </div>
              {!!memo?.attachment?.link && (
                <div className="">
                  <h3 className="mb-4 text-start text-lg font-bold text-primary">
                    {localize('attachments')}:
                  </h3>
                  <a
                    href={memo?.attachment?.link}
                    target="_blank"
                    rel="noreferrer"
                    className="mb-4 rounded p-2 text-primary-light ring-1 ring-primary-lighter hover:text-primary"
                  >
                    {localize('clickToOpen')}
                  </a>
                </div>
              )}
            </div>
          </div>
          <div className="my-4 ms-auto w-fit">
            <Button
              primary
              positive
              size="tiny"
              className="ms-auto"
              onClick={handlePrint}
            >
              <Icon name="print" className="me-2" />
              <span>{localize('print')}</span>
            </Button>
          </div>
        </Modal.Content>
      </AnimatedModal>
    </>
  )
}

export default ViewInternalMemoModal
