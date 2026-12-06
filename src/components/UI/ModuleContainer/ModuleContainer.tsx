interface IModuleContainerProps {
  title: string
  action?: React.ReactNode
  children: React.ReactNode
}
const ModuleContainer = ({
  title = 'module section',
  action,
  children,
}: IModuleContainerProps): React.ReactElement => {
  return (
    <div className="animate__animated animate__fadeIn animate__faster">
      <header className="mb-8 flex flex-row flex-nowrap items-center justify-between">
        <h2 className="capitalize text-primary">{title}</h2>
        {!!action && <div>{action}</div>}
      </header>
      {children && (
        <main
          className="animate__animated animate__fadeIn animate__faster flex h-full min-h-[70vh] w-full flex-col gap-4"
          style={{'--animate-delay': '0.5s'} as any}
        >
          {children}
        </main>
      )}
    </div>
  )
}

export default ModuleContainer
