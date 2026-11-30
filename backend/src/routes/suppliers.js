import { Router } from 'express'
import pool from '../config/db.js'

const router = Router()
const allowedStatuses = new Set(['Active', 'Inactive'])

function cleanSupplier(body) {
  return {
    name: String(body.name || '').trim(),
    contact_person: String(body.person ?? body.contact_person ?? '').trim() || null,
    email: String(body.email || '').trim() || null,
    phone: String(body.phone || '').trim() || null,
    city: String(body.city || '').trim() || null,
    category: String(body.category || '').trim() || null,
    status: allowedStatuses.has(body.status) ? body.status : 'Active',
  }
}

function validateSupplier(supplier) {
  if (!supplier.name) return 'Business name is required.'
  if (supplier.name.length > 150) return 'Business name must be 150 characters or fewer.'
  if (supplier.email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(supplier.email)) return 'Enter a valid email address.'
  return null
}

// List suppliers with the number of products linked to each supplier.
router.get('/', async (_req, res, next) => {
  try {
    const [rows] = await pool.query(`
      SELECT s.id, s.name, s.contact_person AS person, s.email, s.phone,
             s.city, s.category, s.status, s.created_at, s.updated_at,
             COUNT(p.id) AS products
      FROM suppliers s
      LEFT JOIN products p ON p.supplier_id = s.id
      GROUP BY s.id
      ORDER BY s.name ASC
    `)
    res.json({ suppliers: rows })
  } catch (error) {
    next(error)
  }
})

// Get one supplier and the products supplied by that business.
router.get('/:id', async (req, res, next) => {
  try {
    const [rows] = await pool.query(
      'SELECT id, name, contact_person AS person, email, phone, city, category, status, created_at, updated_at FROM suppliers WHERE id = ?',
      [req.params.id],
    )
    if (!rows.length) return res.status(404).json({ message: 'Supplier not found.' })

    const [products] = await pool.query(
      'SELECT id, name, sku, category, price, stock, low_stock_threshold FROM products WHERE supplier_id = ? ORDER BY name ASC',
      [req.params.id],
    )
    res.json({ supplier: { ...rows[0], products: products.length, linkedProducts: products } })
  } catch (error) {
    next(error)
  }
})

router.post('/', async (req, res, next) => {
  try {
    const supplier = cleanSupplier(req.body)
    const validationError = validateSupplier(supplier)
    if (validationError) return res.status(400).json({ message: validationError })

    const [result] = await pool.execute(
      `INSERT INTO suppliers (name, contact_person, email, phone, city, category, status)
       VALUES (?, ?, ?, ?, ?, ?, ?)`,
      [supplier.name, supplier.contact_person, supplier.email, supplier.phone, supplier.city, supplier.category, supplier.status],
    )
    res.status(201).json({
      message: 'Supplier created successfully.',
      supplier: { id: result.insertId, ...supplier, products: 0, linkedProducts: [] },
    })
  } catch (error) {
    if (error.code === 'ER_DUP_ENTRY') return res.status(409).json({ message: 'A supplier with these details already exists.' })
    next(error)
  }
})

router.put('/:id', async (req, res, next) => {
  try {
    const supplier = cleanSupplier(req.body)
    const validationError = validateSupplier(supplier)
    if (validationError) return res.status(400).json({ message: validationError })

    const [result] = await pool.execute(
      `UPDATE suppliers
       SET name = ?, contact_person = ?, email = ?, phone = ?, city = ?, category = ?, status = ?
       WHERE id = ?`,
      [supplier.name, supplier.contact_person, supplier.email, supplier.phone, supplier.city, supplier.category, supplier.status, req.params.id],
    )
    const [exists] = await pool.query('SELECT id FROM suppliers WHERE id = ?', [req.params.id])
    if (!exists.length) return res.status(404).json({ message: 'Supplier not found.' })

    const [rows] = await pool.query(
      'SELECT id, name, contact_person AS person, email, phone, city, category, status FROM suppliers WHERE id = ?',
      [req.params.id],
    )
    const [countRows] = await pool.query('SELECT COUNT(*) AS products FROM products WHERE supplier_id = ?', [req.params.id])
    res.json({ message: 'Supplier updated successfully.', supplier: { ...rows[0], products: countRows[0].products } })
  } catch (error) {
    next(error)
  }
})

router.delete('/:id', async (req, res, next) => {
  try {
    const [result] = await pool.execute('DELETE FROM suppliers WHERE id = ?', [req.params.id])
    if (!result.affectedRows) return res.status(404).json({ message: 'Supplier not found.' })
    res.json({ message: 'Supplier deleted. Linked products remain in inventory without a supplier.' })
  } catch (error) {
    next(error)
  }
})

export default router
