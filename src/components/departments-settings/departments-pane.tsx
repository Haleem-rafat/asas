import classNames from 'classnames'
import {ModuleContainer} from 'components/UI'
import IconButton from 'components/common/icon-button'
import {motion} from 'framer-motion'
import {OrganizationChart} from 'primereact/organizationchart'
import {useState} from 'react'
import {ImTree} from 'react-icons/im'
import {RiAddFill} from 'react-icons/ri'
import {Tab} from 'semantic-ui-react'
import useSWR from 'swr'
import Departments from './departments'
import MainDepartments from './main-departments'
import NewDepartmentModal from './new-department-modal'
import {useLocalize} from '@/hooks'
import {authAxios} from '@/config/axios-config'
import api from '@/api'

export default function DepartmentsSettings(): JSX.Element {
  const [showChart, setShowChart] = useState(false)
  const [isAddMain, setIsAddMain] = useState(false)
  const [addingNewDepartment, setAddingNewDepartment] = useState(false)
  const {localize, lang} = useLocalize()

  const {
    data: heirachyData,
    isLoading,
    isValidating,
    mutate,
  } = useSWR(
    ['departments', 'heirachy'],
    async () =>
      await authAxios.get(api.department.heirachy).then(({data}) => data.data),
  )


  const mappedHierachy = [
    {
      expanded: true,
      className: 'bg-primary-dark text-white rounded-2xl',
      data: {
        type: 'central',
        ...heirachyData?.levelOneDepartment,
        title: 'Central Department',
      },
      children: [
        {
          expanded: false,
          className: 'bg-primary-dark text-white rounded-2xl',
          data: {
            type: 'central',
            ...heirachyData?.centralDepartment,
            title: 'Central Department',
          },
          children: [
            ...(heirachyData?.mainDepartmentsAndSub?.map(mainDepartment => ({
              className: 'bg-primary text-white rounded-xl',
              data: {
                type: 'main',
                ...mainDepartment,
                title: 'Main Department',
              },

              children: [
                ...(mainDepartment?.subDepartments?.map(subDepartment => ({
                  className: 'bg-primary-light text-white rounded-xl',
                  data: {
                    type: 'sub',
                    ...subDepartment,
                  },
                })) ?? []),
                {
                  className: 'bg-primary-light text-white rounded-xl',
                  data: {
                    type: 'sub-add',
                    title: 'Add Sub Department',
                  },
                },
              ],
            })) ?? []),
            {
              className: 'bg-primary-light text-white rounded-xl',
              data: {
                type: 'main-add',
                title: 'Add Main Department',
              },
            },
          ],
        },
      ],
    },
  ]

  const nodeTemplate = node => {
    const currentLang = lang
    const otherLang = currentLang === 'en' ? 'ar' : 'en'

    if (node.data.type === 'main-add')
      return (
        <button
          onClick={() => {
            setIsAddMain(true)
            setAddingNewDepartment(true)
          }}
          className="m-0 flex h-16 w-32 cursor-pointer items-center justify-center rounded-md bg-primary-lighter p-0 text-primary-dark hover:bg-primary-light hover:text-white"
        >
          <RiAddFill size="40" />
        </button>
      )
    if (node.data.type === 'sub-add')
      return (
        <button
          onClick={() => {
            setIsAddMain(false)
            setAddingNewDepartment(true)
          }}
          className="m-0 flex h-8 w-8 cursor-pointer items-center justify-center rounded-md bg-primary-lighter p-0 text-primary-dark hover:bg-primary-light hover:text-white"
        >
          <RiAddFill size="40" />
        </button>
      )

    return (
      <div
        className={classNames(
          'flex flex-col items-center justify-center rounded-2xl p-2',
          {
            'bg-primary-dark text-white': node.data.type === 'central',
            'bg-primary text-white': node.data.type === 'main',
            'bg-primary-light text-white': node.data.type === 'sub',
          },
        )}
      >
        <div>
          <p className="font-semibold">
            {node.data[`name${currentLang.toUpperCase()}`]}
          </p>
          <p>{node.data[`name${otherLang.toUpperCase()}`]}</p>
        </div>
      </div>
    )
  }

  const panes = [
    {
      menuItem: localize('mainDepartments'),
      render: () => <MainDepartments />,
    },
    {
      menuItem: localize('departments'),
      render: () => <Departments />,
    },
  ]

  return (
    <ModuleContainer title={localize('departments')}>
      <div className="flex w-full flex-row flex-nowrap justify-end">
        <IconButton
          active={showChart}
          color="primary"
          basic={false}
          size="small"
          loading={isLoading || isValidating}
          onClick={() => {
            setShowChart(s => !s)
          }}
          className="flex flex-row gap-3"
          compact
          positive
          toggle
          type="button"
        >
          {localize('show')}
          <ImTree className="text-white" />
        </IconButton>
      </div>
      <motion.div
        className="my-3 overflow-hidden overflow-x-auto rounded-xl border-2"
        animate={{
          height: showChart ? '100%' : '0',
          opacity: showChart ? 1 : 0,
          padding: showChart ? '1rem' : '0',
        }}
        transition={{
          duration: 0.3,
          type: 'tween',
          ease: 'easeInOut',
        }}
      >
        <OrganizationChart value={mappedHierachy} nodeTemplate={nodeTemplate} />
      </motion.div>

      <Tab
        menu={{secondary: true}}
        panes={panes}
        className={'center-tabs border-t border-t-primary pt-5'}
      />
      <NewDepartmentModal
        isCentral={false}
        isMain={isAddMain}
        isOpen={addingNewDepartment}
        onClose={() => {
          setAddingNewDepartment(p => !p)
        }}
        reload={mutate}
      />
    </ModuleContainer>
  )
}

interface IDepartment {
  _id: string
  nameEN: string
  nameAR: string
  createdAt: string
  updatedAt: string
  __v: number
}

interface ISubDepartment extends IDepartment {
  mainDepartment: string
  isCentral: boolean
  isMain: boolean
}

interface IMainDepartment extends IDepartment {
  isCentral: boolean
  isMain: boolean

  subDepartments: ISubDepartment[]
}

interface ICentralDepartment extends IDepartment {
  isCentral: boolean
  isMain: boolean

  __v: number
}

interface IDepartmentHierarchy {
  levelOneDepartment: any
  centralDepartment: ICentralDepartment
  mainDepartmentsAndSub: IMainDepartment[]
}
