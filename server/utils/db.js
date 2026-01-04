// server/utils/db.js
import mysql from 'mysql2/promise'

let pool = null

export const getDbPool = () => {
  if (!pool) {
    pool = mysql.createPool({
      host: 'localhost',
      port: 3306,
      user: 'webmaster',
      password: '12345',
      database: 'webdev',
      waitForConnections: true,
      connectionLimit: 10,
      queueLimit: 0
    })
  }
  return pool
}

export const executeQuery = async (query, params = []) => {
  const pool = getDbPool()
  try {
    const [rows] = await pool.execute(query, params)
    return rows
  } catch (error) {
    console.error('Database query error:', error)
    throw error
  }
}