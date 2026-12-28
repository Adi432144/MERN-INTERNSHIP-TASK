/**
 * Attach process-level handlers so unexpected errors are logged instead of
 * crashing the Node process. Returns a cleanup function used by tests.
 */
export function installProcessGuards(logger, proc = process) {
  const describe = (err) => ({
    error: err instanceof Error ? err.message : String(err),
    stack: err instanceof Error ? err.stack : undefined,
  })

  const onUncaught = (err) => logger.error('Uncaught exception (process kept alive)', describe(err))
  const onRejection = (reason) => logger.error('Unhandled promise rejection (process kept alive)', describe(reason))

  proc.on('uncaughtException', onUncaught)
  proc.on('unhandledRejection', onRejection)

  return () => {
    proc.off('uncaughtException', onUncaught)
    proc.off('unhandledRejection', onRejection)
  }
}
