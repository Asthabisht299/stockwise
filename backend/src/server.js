import 'dotenv/config'
import express from 'express'
import cors from 'cors'
import helmet from 'helmet'
import morgan from 'morgan'
import pool, { testDatabaseConnection } from './config/db.js'
import suppliersRouter from './routes/suppliers.js'
import productsRouter from './routes/products.js'

const app = express()
const PORT = Number(process.env.PORT || 5000)

app.use(helmet())
app.use(cors({
  origin: process.env.CLIENT_ORIGIN || 'http://localhost:5173',
  methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE'],
}))
app.use(express.json({ limit: '1mb' }))
app.use(morgan('dev'))

app.get('/api/health', async (_req, res) => {
  try {
    await testDatabaseConnection()
    res.json({ status: 'ok', database: 'connected', service: 'StockWise API' })
  } catch {
    res.status(503).json({ status: 'error', database: 'disconnected', message: 'The API is running, but MySQL is not connected.' })
  }
})

app.use('/api/suppliers', suppliersRouter)
app.use('/api/products', productsRouter)

app.use((req, res) => {
  res.status(404).json({ message: `Route not found: ${req.method} ${req.originalUrl}` })
})

app.use((error, _req, res, _next) => {
  console.error(error)
  if (error.code === 'ER_NO_SUCH_TABLE' || error.code === 'ER_BAD_DB_ERROR') {
    return res.status(503).json({ message: 'Database tables are not ready. Run database/schema.sql first.' })
  }
  res.status(500).json({ message: 'Something went wrong on the server.' })
})

async function startServer() {
  try {
    await pool.query('SELECT 1')
    console.log('MySQL connection established.')
  } catch (error) {
    console.error('MySQL connection failed:', error.message)
    console.error('Check backend/.env and run database/schema.sql.')
  }

  app.listen(PORT, () => {
    console.log(`StockWise API listening at http://localhost:${PORT}`)
  })
}

startServer()
