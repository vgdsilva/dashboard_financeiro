import { CreateCategory } from '@application/usecases/CreateCategory.ts'
import { CreateTransaction } from '@application/usecases/CreateTransaction.ts'
import { GetCashFlow } from '@application/usecases/GetCashFlow.ts'
import { GetCurrentUser } from '@application/usecases/GetCurrentUser.ts'
import { ListCategories } from '@application/usecases/ListCategories.ts'
import { ListTransactions } from '@application/usecases/ListTransactions.ts'
import { Login } from '@application/usecases/Login.ts'
import { RegisterUser } from '@application/usecases/RegisterUser.ts'
import { RemoveCategory } from '@application/usecases/RemoveCategory.ts'
import { RemoveTransaction } from '@application/usecases/RemoveTransaction.ts'
import { UpdateCategory } from '@application/usecases/UpdateCategory.ts'
import { UpdateTransaction } from '@application/usecases/UpdateTransaction.ts'
import { PgPromiseAdapter } from '@external/database/PgPromiseAdapter.ts'
import { FastifyAdapter } from '@external/http/FastifyAdapter.ts'
import { JwtTokenManager } from '@external/security/JwtTokenManager.ts'
import { ScryptPasswordHasher } from '@external/security/ScryptPasswordHasher.ts'
import { AuthRestController } from '@infra/controllers/AuthRestController.ts'
import { CategoryRestController } from '@infra/controllers/CategoryRestController.ts'
import { DashboardRestController } from '@infra/controllers/DashboardRestController.ts'
import { TransactionRestController } from '@infra/controllers/TransactionRestController.ts'
import { TransactionQueryDAOSQL } from '@infra/database/DAOs/TransactionQueryDAOSQL.ts'
import { CategoryRepositorySQL } from '@infra/database/repositories/CategoryRepositorySQL.ts'
import { TransactionRepositorySQL } from '@infra/database/repositories/TransactionRepositorySQL.ts'
import { UserRepositorySQL } from '@infra/database/repositories/UserRepositorySQL.ts'

const databaseConnection = new PgPromiseAdapter(
  String(process.env.DATABASE_URL),
)
const tokenManager = new JwtTokenManager(
  String(process.env.JWT_SECRET ?? ''),
  Number(process.env.JWT_EXPIRES_IN_SECONDS) || undefined,
)
const passwordHasher = new ScryptPasswordHasher()
const corsOrigins = String(process.env.CORS_ORIGINS ?? '')
  .split(',')
  .map((origin) => origin.trim())
  .filter(Boolean)
const httpRestServer = new FastifyAdapter(tokenManager, {
  corsOrigins,
  logger: process.env.HTTP_LOG === 'true',
})

const userRepository = new UserRepositorySQL(databaseConnection)
const categoryRepository = new CategoryRepositorySQL(databaseConnection)
const transactionRepository = new TransactionRepositorySQL(databaseConnection)
const transactionQuery = new TransactionQueryDAOSQL(databaseConnection)

new AuthRestController(
  httpRestServer,
  new RegisterUser(
    userRepository,
    categoryRepository,
    passwordHasher,
    tokenManager,
  ),
  new Login(userRepository, passwordHasher, tokenManager),
  new GetCurrentUser(userRepository),
)
new CategoryRestController(
  httpRestServer,
  new ListCategories(categoryRepository),
  new CreateCategory(categoryRepository),
  new UpdateCategory(categoryRepository, transactionRepository),
  new RemoveCategory(categoryRepository, transactionRepository),
)
new TransactionRestController(
  httpRestServer,
  new ListTransactions(transactionQuery),
  new CreateTransaction(categoryRepository, transactionRepository),
  new UpdateTransaction(categoryRepository, transactionRepository),
  new RemoveTransaction(transactionRepository),
)
new DashboardRestController(
  httpRestServer,
  new GetCashFlow(categoryRepository, transactionQuery),
)

await httpRestServer.listen(Number(process.env.PORT) || 3333)

let shuttingDown = false
const gracefulShutdown = async () => {
  if (shuttingDown) return
  shuttingDown = true
  try {
    await httpRestServer.close()
    await databaseConnection.close()
    console.log('Aplicação finalizada')
  } catch (error: any) {
    console.log(
      `Erro ao finalizar a aplicação: ${error.message}, stack: ${error.stack}`,
    )
  }
}

process.on('SIGTERM', gracefulShutdown)
process.on('SIGINT', gracefulShutdown)
