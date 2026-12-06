import {useEffect, useState} from 'react'
import {RiAddFill} from 'react-icons/ri'
import {Tab} from 'semantic-ui-react'
import {type IDepartment} from 'types/department.type'
import api from '../../api'
import {authAxios} from '../../config/axios-config'
import {useLanguage} from '../../lib/language-context'
import useAxios from '../../lib/use-axios'
import content from '../../localization/content'
import localizationKeys from '../../localization/localization-keys'
import DepartmentDetailsModal from './department-details-modal'
import DepartmentItem from './department-item'
import NewDepartmentModal from './new-department-modal'
import {useLocalize} from '@/hooks'

const MainDepartments = () => {
  const {lang, localize} = useLocalize()
  const selectedContent: Record<string, string> = (content as any)[lang]

  const [addingNewDepartment, setAddingNewDepartment] = useState(null)
  const [forceReload, setForceReload] = useState(false)
  const [viewingDetailsOf, setViewDetailsOf] = useState(null)

  const {run, data, isLoading, isIdle} = useAxios({data: []})
  const centralDepartments = data?.filter((d: IDepartment) => d.isCentral) as
    | IDepartment[]
    | []
  const mainDepartments = data?.filter(
    (d: IDepartment) => !d.isCentral && d.level !== 1,
  ) as IDepartment[] | []
  const levelOneDepartments = data?.filter(
    (d: IDepartment) => !d.isCentral && d.level === 1,
  ) as IDepartment[] | []

  useEffect(() => {
    run(authAxios.get(api.department.get({type: 'main'})))
  }, [run, forceReload])

  return (
    <Tab.Pane
      loading={isLoading}
      className={`${
        data?.length > 0 ? 'animate-in' : ''
      } flex flex-wrap items-center gap-3 p-0 shadow-none`}
    >
      {isLoading || isIdle ? null : (
        <div>
          <section className="mb-8">
            <h3 className="mb-2">{localize('topLevelDepartment')}</h3>
            {levelOneDepartments?.map(d => (
              <DepartmentItem
                department={d}
                onClick={() => {
                  setViewDetailsOf(d)
                }}
              />
            ))}

            {centralDepartments?.length === 0 && (
              <div
                onClick={() => {
                  setAddingNewDepartment(true)
                }}
                className="flex h-32 w-72 cursor-pointer items-center justify-center rounded-md bg-primary-lighter text-primary-dark hover:bg-primary-light hover:text-white"
              >
                <RiAddFill size="40" />
              </div>
            )}
          </section>
          <section className="mb-8">
            <h3 className="mb-2">{localize('centralDepartment')}</h3>
            {centralDepartments?.map(d => (
              <DepartmentItem
                department={d}
                onClick={() => {
                  setViewDetailsOf(d)
                }}
              />
            ))}

            {centralDepartments?.length === 0 && (
              <div
                onClick={() => {
                  setAddingNewDepartment(true)
                }}
                className="flex h-32 w-72 cursor-pointer items-center justify-center rounded-md bg-primary-lighter text-primary-dark hover:bg-primary-light hover:text-white"
              >
                <RiAddFill size="40" />
              </div>
            )}
          </section>
          <section className="mt-4">
            <h3 className="mb-2">{localize('mainDepartments')}</h3>
            <div className="flex flex-wrap items-start gap-3">
              {mainDepartments?.map(d => (
                <DepartmentItem
                  department={d}
                  onClick={() => {
                    setViewDetailsOf(d)
                  }}
                />
              ))}

              <div
                onClick={() => {
                  setAddingNewDepartment(true)
                }}
                className="flex h-32 w-72 cursor-pointer items-center justify-center rounded-md bg-primary-lighter text-primary-dark hover:bg-primary-light hover:text-white"
              >
                <RiAddFill size="40" />
              </div>
            </div>
          </section>
        </div>
      )}

      {viewingDetailsOf && (
        <DepartmentDetailsModal
          isOpen={Boolean(viewingDetailsOf)}
          onClose={() => {
            setViewDetailsOf(null)
          }}
          department={viewingDetailsOf}
          reload={() => {
            setForceReload(p => !p)
          }}
        />
      )}

      <NewDepartmentModal
        isCentral={centralDepartments?.length === 0}
        isMain={true}
        isOpen={addingNewDepartment}
        onClose={() => {
          setAddingNewDepartment(p => !p)
        }}
        reload={() => {
          setForceReload(p => !p)
        }}
      />
    </Tab.Pane>
  )
}

export default MainDepartments
