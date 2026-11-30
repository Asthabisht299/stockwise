import { Router } from 'express'
import pool from '../config/db.js'

const router = Router()

function cleanProduct(body) {
  return {
    name: String(body.name || '').trim(),
    sku: String(body.sku || '').trim(),
    category: String(body.category || '').trim() || null,
    price: Number(body.price),
    stock: Number(body.stock),
    low_stock_threshold: body.low_stock_threshold === undefined ? 10 : Number(body.low_stock_threshold),
    supplier_id: body.supplier_id ? Number(body.supplier_id) : null,
  }
}

function validateProduct(product) {
  if (!product.name) return 'Product name is required.'
  if (!product.sku) return 'SKU is required.'
  if (!Number.isFinite(product.price) || product.price < 0) return 'Price must be zero or greater.'
  if (!Number.isInteger(product.stock) || product.stock < 0) return 'Stock must be a whole number of zero or greater.'
  if (!Number.isInteger(product.low_stock_threshold) || product.low_stock_threshold < 0) return 'Low-stock threshold must be a whole number of zero or greater.'
  return null
}

router.get('/', async (_req, res, next) => {
  try {
    const [products] = await pool.query(`
      SELECT p.id, p.name, p.sku, p.category, p.price, p.stock,
             p.low_stock_threshold, p.supplier_id, s.name AS supplier_name,
             p.created_at, p.updated_at
      FROM products p
      LEFT JOIN suppliers s ON s.id = p.supplier_id
      ORDER BY p.created_at DESC
    `)
    res.json({ products })
  } catch (error) {
    next(error)
  }
})

router.post('/', async (req, res, next) => {
  try {
    const product = cleanProduct(req.body)
    const validationError = validateProduct(product)
    if (validationError) return res.status(400).json({ message: validationError })

    const [result] = await pool.execute(
      `INSERT INTO products (name, sku, category, price, stock, low_stock_threshold, supplier_id)
       VALUES (?, ?, ?, ?, ?, ?, ?)`,
      [product.name, product.sku, product.category, product.price, product.stock, product.low_stock_threshold, product.supplier_id],
    )
    res.status(201).json({ message: 'Product created successfully.', product: { id: result.insertId, ...product } })
  } catch (error) {
    if (error.code === 'ER_DUP_ENTRY') return res.status(409).json({ message: 'That SKU is already in use.' })
    if (error.code === 'ER_NO_REFERENCED_ROW_2') return res.status(400).json({ message: 'Selected supplier does not exist.' })
    next(error)
  }
})

router.put('/:id', async (req, res, next) => {
  try {
    const product = cleanProduct(req.body)
    const validationError = validateProduct(product)
    if (validationError) return res.status(400).json({ message: validationError })

    const [result] = await pool.execute(
      `UPDATE products SET name = ?, sku = ?, category = ?, price = ?, stock = ?,
       low_stock_threshold = ?, supplier_id = ? WHERE id = ?`,
      [product.name, product.sku, product.category, product.price, product.stock, product.low_stock_threshold, product.supplier_id, req.params.id],
    )
    const [exists] = await pool.query('SELECT id FROM products WHERE id = ?', [req.params.id])
    if (!exists.length) return res.status(404).json({ message: 'Product not found.' })
    res.json({ message: 'Product updated successfully.', product: { id: Number(req.params.id), ...product } })
  } catch (error) {
    if (error.code === 'ER_DUP_ENTRY') return res.status(409).json({ message: 'That SKU is already in use.' })
    if (error.code === 'ER_NO_REFERENCED_ROW_2') return res.status(400).json({ message: 'Selected supplier does not exist.' })
    next(error)
  }
})


// Adjust stock without replacing the rest of the product record.
router.patch('/:id/stock', async (req, res, next) => {
  try {
    const change = Number(req.body.change)
    if (!Number.isInteger(change) || change === 0) {
      return res.status(400).json({ message: 'Stock change must be a non-zero whole number.' })
    }
    const [result] = await pool.execute(
      'UPDATE products SET stock = GREATEST(0, stock + ?) WHERE id = ?',
      [change, req.params.id],
    )
    const [rows] = await pool.query('SELECT id, name, sku, category, price, stock, low_stock_threshold, supplier_id FROM products WHERE id = ?', [req.params.id])
    if (!rows.length) return res.status(404).json({ message: 'Product not found.' })
    res.json({ message: 'Stock updated successfully.', product: rows[0] })
  } catch (error) {
    next(error)
  }
})

router.delete('/:id', async (req, res, next) => {
  try {
    const [result] = await pool.execute('DELETE FROM products WHERE id = ?', [req.params.id])
    if (!result.affectedRows) return res.status(404).json({ message: 'Product not found.' })
    res.json({ message: 'Product deleted successfully.' })
  } catch (error) {
    next(error)
  }
})

export default router
