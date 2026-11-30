import { useEffect, useMemo, useState } from 'react'
import {
  Activity, AlertTriangle, ArrowDownRight, ArrowUpRight, Bell, Boxes,
  CalendarDays, ChevronDown, ChevronRight, CircleHelp, ClipboardList,
  Download, LayoutDashboard, Menu, Package, Plus, Search, Settings,
  ShoppingCart, Sparkles, Truck, X
} from 'lucide-react'
import {
  Area, AreaChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis
} from 'recharts'
import './App.css'
import SuppliersPage from './components/SuppliersPage'
import api from './lib/api'

const salesData = [
  { day: 'Mon', sales: 4200, purchases: 2800 },
  { day: 'Tue', sales: 5100, purchases: 3400 },
  { day: 'Wed', sales: 3900, purchases: 2500 },
  { day: 'Thu', sales: 6200, purchases: 4100 },
  { day: 'Fri', sales: 5700, purchases: 3600 },
  { day: 'Sat', sales: 7600, purchases: 4700 },
  { day: 'Sun', sales: 6800, purchases: 3900 },
]

const initialProducts = [
  { id: 'PRD-1024', name: 'Organic Whole Milk', category: 'Dairy', sku: 'DAI-001', stock: 12, price: 64, status: 'Low stock', color: 'mint' },
  { id: 'PRD-1023', name: 'Basmati Rice 5kg', category: 'Grains', sku: 'GRA-014', stock: 84, price: 540, status: 'In stock', color: 'blue' },
  { id: 'PRD-1022', name: 'Cold Pressed Oil', category: 'Essentials', sku: 'ESS-032', stock: 8, price: 220, status: 'Low stock', color: 'amber' },
  { id: 'PRD-1021', name: 'Fresh Orange Juice', category: 'Beverages', sku: 'BEV-008', stock: 0, price: 95, status: 'Out of stock', color: 'peach' },
  { id: 'PRD-1020', name: 'Whole Wheat Bread', category: 'Bakery', sku: 'BAK-003', stock: 36, price: 45, status: 'In stock', color: 'lavender' },
]

const navGroups = [
  { label: 'WORKSPACE', items: [{ name: 'Dashboard', icon: LayoutDashboard }, { name: 'Inventory', icon: Package }, { name: 'Orders & Sales', icon: ShoppingCart }, { name: 'Suppliers', icon: Truck }] },
  { label: 'MANAGE', items: [{ name: 'Reports', icon: ClipboardList }, { name: 'Settings', icon: Settings }] },
]

function App() {
  const [activePage, setActivePage] = useState('Dashboard')
  const [query, setQuery] = useState('')
  const [period, setPeriod] = useState('This week')
  const [products, setProducts] = useState(initialProducts)
  const [showAdd, setShowAdd] = useState(false)
  const [mobileNav, setMobileNav] = useState(false)
  const [newProduct, setNewProduct] = useState({ name: '', sku: '', category: '', stock: '', price: '', supplier_id: '' })
  const [apiConnected, setApiConnected] = useState(false)
  const [suppliers, setSuppliers] = useState([])
  const [productMessage, setProductMessage] = useState('')
  const [categoryFilter, setCategoryFilter] = useState('All categories')
  const [statusFilter, setStatusFilter] = useState('All status')

  useEffect(() => {
    let cancelled = false
    Promise.all([api.get('/products'), api.get('/suppliers')])
      .then(([productResponse, supplierResponse]) => {
        if (cancelled) return
        const loadedProducts = (productResponse.data.products || []).map((product) => ({
          ...product,
          id: String(product.id),
          price: Number(product.price),
          stock: Number(product.stock),
          status: Number(product.stock) === 0 ? 'Out of stock' : Number(product.stock) <= Number(product.low_stock_threshold ?? 10) ? 'Low stock' : 'In stock',
          color: 'mint',
        }))
        setProducts(loadedProducts)
        setSuppliers(supplierResponse.data.suppliers || [])
        setApiConnected(true)
      })
      .catch(() => { if (!cancelled) setApiConnected(false) })
    return () => { cancelled = true }
  }, [])

  const filteredProducts = useMemo(() => products.filter((product) => {
    const matchesQuery = [product.name, product.category, product.sku].some((value) => value.toLowerCase().includes(query.toLowerCase()))
    const matchesCategory = categoryFilter === 'All categories' || product.category === categoryFilter
    const currentStatus = product.stock === 0 ? 'Out of stock' : product.stock <= 15 ? 'Low stock' : 'In stock'
    const matchesStatus = statusFilter === 'All status' || currentStatus === statusFilter
    return matchesQuery && matchesCategory && matchesStatus
  }), [products, query, categoryFilter, statusFilter])

  const categories = useMemo(() => ['All categories', ...new Set(products.map((product) => product.category))], [products])

  const updateStock = async (productId, change) => {
    if (apiConnected) {
      try {
        const { data } = await api.patch('/products/' + productId + '/stock', { change })
        const updated = data.product
        setProducts((current) => current.map((product) => product.id === String(productId) ? {
          ...product,
          stock: Number(updated.stock),
          status: Number(updated.stock) === 0 ? 'Out of stock' : Number(updated.stock) <= Number(updated.low_stock_threshold) ? 'Low stock' : 'In stock',
        } : product))
      } catch (error) {
        setProductMessage(error.response?.data?.message || 'Could not update stock. Please try again.')
        window.setTimeout(() => setProductMessage(''), 3000)
      }
      return
    }
    setProducts((current) => current.map((product) => {
      if (product.id !== productId) return product
      const stock = Math.max(0, product.stock + change)
      return { ...product, stock, status: stock === 0 ? 'Out of stock' : stock <= 15 ? 'Low stock' : 'In stock' }
    }))
  }

  const addProduct = async (event) => {
    event.preventDefault()
    if (!newProduct.name.trim() || !newProduct.sku.trim()) return
    const stock = Number(newProduct.stock) || 0
    const payload = {
      name: newProduct.name.trim(),
      sku: newProduct.sku.trim(),
      category: newProduct.category.trim() || 'Uncategorised',
      stock,
      price: Number(newProduct.price) || 0,
      supplier_id: newProduct.supplier_id ? Number(newProduct.supplier_id) : null,
    }
    try {
      if (apiConnected) {
        const { data } = await api.post('/products', payload)
        const product = data.product
        setProducts((current) => [{
          ...product,
          id: String(product.id),
          price: Number(product.price),
          stock: Number(product.stock),
          status: stock === 0 ? 'Out of stock' : stock <= Number(product.low_stock_threshold) ? 'Low stock' : 'In stock',
          color: 'blue',
        }, ...current])
        setProductMessage('Product saved to MySQL')
      } else {
        setProducts((current) => [{
          ...payload,
          id: `PRD-${Date.now().toString().slice(-4)}`,
          status: stock === 0 ? 'Out of stock' : stock <= 15 ? 'Low stock' : 'In stock',
          color: 'blue',
        }, ...current])
        setProductMessage('Product added to local demo')
      }
      setNewProduct({ name: '', sku: '', category: '', stock: '', price: '', supplier_id: '' })
      setShowAdd(false)
      setActivePage('Inventory')
    } catch (error) {
      setProductMessage(error.response?.data?.message || 'Could not add product. Check the backend and try again.')
    }
    window.setTimeout(() => setProductMessage(''), 3000)
  }

  const pageTitle = activePage === 'Dashboard' ? 'Dashboard overview' : activePage
  const isDashboard = activePage === 'Dashboard'

  return (
    <div className="app-shell">
      {mobileNav && <button className="mobile-scrim" aria-label="Close menu" onClick={() => setMobileNav(false)} />}
      <aside className={`sidebar ${mobileNav ? 'sidebar-open' : ''}`}>
        <div className="brand">
          <div className="brand-mark"><Boxes size={22} strokeWidth={2.4} /></div>
          <div><span className="brand-name">stockwise</span><span className="brand-caption">INVENTORY, SIMPLIFIED</span></div>
          <button className="icon-button mobile-close" onClick={() => setMobileNav(false)} aria-label="Close navigation"><X size={18} /></button>
        </div>

        <div className="workspace-switcher">
          <div className="workspace-avatar">G</div>
          <div className="workspace-copy"><strong>Green Basket Store</strong><span>Free workspace</span></div>
          <ChevronDown size={15} className="muted-icon" />
        </div>

        <nav className="side-nav">
          {navGroups.map((group) => (
            <div className="nav-group" key={group.label}>
              <p className="nav-label">{group.label}</p>
              {group.items.map(({ name, icon: Icon }) => (
                <button key={name} className={`nav-link ${activePage === name ? 'active' : ''}`} onClick={() => { setActivePage(name); setMobileNav(false) }}>
                  <Icon size={18} strokeWidth={1.9} /><span>{name}</span>
                  {name === 'Inventory' && <span className="nav-count">{products.length}</span>}
                </button>
              ))}
            </div>
          ))}
        </nav>

        <div className="sidebar-bottom">
          <div className="help-card">
            <div className="help-icon"><CircleHelp size={17} /></div>
            <strong>Need a hand?</strong>
            <p>Explore our quick guides to get the most out of StockWise.</p>
            <button onClick={() => setActivePage('Help center')}>Visit help center <ArrowUpRight size={14} /></button>
          </div>
          <div className="profile-row">
            <div className="profile-avatar">A</div>
            <div className="profile-copy"><strong>Store Admin</strong><span>Administrator</span></div>
            <Settings size={17} className="muted-icon" />
          </div>
        </div>
      </aside>

      <main className="main-area">
        <header className="topbar">
          <div className="breadcrumb"><button className="mobile-menu icon-button" onClick={() => setMobileNav(true)} aria-label="Open navigation"><Menu size={20} /></button><span>Workspace</span><ChevronRight size={14} /><strong>{activePage}</strong></div>
          <div className="topbar-actions">
            <span className={`connection-pill ${apiConnected ? 'connection-online' : 'connection-demo'}`}><i />{apiConnected ? 'Database connected' : 'Demo mode'}</span>
            {activePage !== 'Suppliers' && <div className="search-box"><Search size={16} /><input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Search products..." aria-label="Search products" /><kbd>⌘ K</kbd></div>}
            <button className="notification-button" aria-label="Notifications"><Bell size={18} /><i /></button>
            <div className="top-avatar">A</div>
          </div>
        </header>

        <div className="page-content">
          <section className="welcome-row">
            <div>
              <div className="eyebrow"><span className="live-dot" /> YOUR STORE AT A GLANCE</div>
              <h1>{isDashboard ? 'Good morning, Admin' : pageTitle}<span className="wave">✦</span></h1>
              <p className="page-subtitle">{isDashboard ? 'Here’s what’s happening with your inventory today.' : `Manage your store’s ${activePage.toLowerCase()} in one place.`}</p>
            </div>
            {activePage !== 'Suppliers' && <div className="welcome-actions">
              <button className="button button-secondary" onClick={() => window.print()}><Download size={16} /> Export</button>
              <button className="button button-primary" onClick={() => setShowAdd(true)}><Plus size={17} /> Add product</button>
            </div>}
          </section>

          {!isDashboard && activePage !== 'Inventory' && <div className="notice-banner"><Sparkles size={18} /><div><strong>{activePage} workspace</strong><span>This section is being built. Your dashboard and product list are ready to explore.</span></div></div>}

          {activePage !== 'Suppliers' && <section className="stats-grid">
            <article className="stat-card">
              <div className="stat-top"><span>Total products</span><span className="stat-icon icon-purple"><Package size={18} /></span></div>
              <div className="stat-value">{products.length + 243}<span className="stat-unit">items</span></div>
              <div className="stat-foot positive"><ArrowUpRight size={15} /> <strong>8.2%</strong><span>vs last month</span></div>
            </article>
            <article className="stat-card">
              <div className="stat-top"><span>Stock value</span><span className="stat-icon icon-green"><Boxes size={18} /></span></div>
              <div className="stat-value">₹4,82,560</div>
              <div className="stat-foot positive"><ArrowUpRight size={15} /> <strong>4.6%</strong><span>vs last month</span></div>
            </article>
            <article className="stat-card">
              <div className="stat-top"><span>Low stock items</span><span className="stat-icon icon-orange"><AlertTriangle size={18} /></span></div>
              <div className="stat-value">12<span className="stat-unit">items</span></div>
              <div className="stat-foot negative"><ArrowDownRight size={15} /> <strong>2 items</strong><span>need attention</span></div>
            </article>
            <article className="stat-card">
              <div className="stat-top"><span>Orders this month</span><span className="stat-icon icon-blue"><ShoppingCart size={18} /></span></div>
              <div className="stat-value">1,284</div>
              <div className="stat-foot positive"><ArrowUpRight size={15} /> <strong>12.8%</strong><span>vs last month</span></div>
            </article>
          </section>}

          {activePage === 'Suppliers' ? <SuppliersPage /> : activePage === 'Inventory' ? (
            <section className="panel inventory-management">
              <div className="inventory-toolbar">
                <div>
                  <h2>All products <span className="inventory-total">{products.length} products</span></h2>
                  <p>Track quantities, review stock levels and make quick adjustments.</p>
                </div>
                <div className="inventory-filters">
                  <select value={categoryFilter} onChange={(event) => setCategoryFilter(event.target.value)} aria-label="Filter by category">
                    {categories.map((category) => <option key={category}>{category}</option>)}
                  </select>
                  <select value={statusFilter} onChange={(event) => setStatusFilter(event.target.value)} aria-label="Filter by stock status">
                    <option>All status</option><option>In stock</option><option>Low stock</option><option>Out of stock</option>
                  </select>
                </div>
              </div>
              <div className="inventory-summary">
                <div><span className="summary-dot summary-green" /> <strong>{products.filter((product) => product.stock > 15).length}</strong> In stock</div>
                <div><span className="summary-dot summary-amber" /> <strong>{products.filter((product) => product.stock > 0 && product.stock <= 15).length}</strong> Low stock</div>
                <div><span className="summary-dot summary-red" /> <strong>{products.filter((product) => product.stock === 0).length}</strong> Out of stock</div>
              </div>
              <div className="table-scroll inventory-table-wrap">
                <table className="inventory-table">
                  <thead><tr><th>PRODUCT</th><th>SKU</th><th>CATEGORY</th><th>UNIT PRICE</th><th>QUANTITY</th><th>STATUS</th><th>ADJUST STOCK</th></tr></thead>
                  <tbody>
                    {filteredProducts.map((product) => {
                      const status = product.stock === 0 ? 'Out of stock' : product.stock <= 15 ? 'Low stock' : 'In stock'
                      return <tr key={product.id}>
                        <td><div className="product-name-cell"><span className={`product-thumb ${product.color}`}><Package size={17} /></span><span><strong>{product.name}</strong><small>{product.id}</small></span></div></td>
                        <td className="sku-cell">{product.sku}</td>
                        <td>{product.category}</td>
                        <td>₹{product.price.toLocaleString('en-IN')}</td>
                        <td><strong className="stock-number">{product.stock}</strong></td>
                        <td><span className={`status-pill ${status === 'In stock' ? 'status-good' : status === 'Low stock' ? 'status-low' : 'status-out'}`}><i />{status}</span></td>
                        <td><div className="stock-adjust"><button type="button" onClick={() => updateStock(product.id, -1)} aria-label={`Remove one ${product.name}`}>−</button><button type="button" onClick={() => updateStock(product.id, 1)} aria-label={`Add one ${product.name}`}>+</button></div></td>
                      </tr>
                    })}
                    {filteredProducts.length === 0 && <tr><td colSpan="7" className="empty-state">No products match these filters. Try changing your search or filters.</td></tr>}
                  </tbody>
                </table>
              </div>
              <div className="inventory-footnote"><AlertTriangle size={14} />{apiConnected ? 'Stock changes are saved to your StockWise database.' : 'Demo mode is active. Start the backend to save changes to MySQL.'}</div>
            </section>
          ) : (
            <>
          <section className="overview-grid">
            <article className="panel chart-panel">
              <div className="panel-heading">
                <div><h2>Sales & purchases</h2><p>Keep an eye on your store’s movement</p></div>
                <select value={period} onChange={(event) => setPeriod(event.target.value)} aria-label="Chart period"><option>This week</option><option>This month</option><option>This year</option></select>
              </div>
              <div className="chart-legend"><span><i className="legend-dot sales-dot" /> Sales</span><span><i className="legend-dot purchase-dot" /> Purchases</span><span className="chart-total">₹42,800 <small>total sales</small></span></div>
              <div className="chart-wrap">
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={salesData} margin={{ top: 10, right: 8, left: -18, bottom: 0 }}>
                    <defs><linearGradient id="salesFill" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stopColor="#3b9b82" stopOpacity={0.2} /><stop offset="95%" stopColor="#3b9b82" stopOpacity={0} /></linearGradient><linearGradient id="purchaseFill" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stopColor="#9da7bd" stopOpacity={0.15} /><stop offset="95%" stopColor="#9da7bd" stopOpacity={0} /></linearGradient></defs>
                    <CartesianGrid stroke="#edf0f2" strokeDasharray="4 5" vertical={false} />
                    <XAxis dataKey="day" axisLine={false} tickLine={false} tick={{ fill: '#9aa3ad', fontSize: 11 }} dy={10} />
                    <YAxis axisLine={false} tickLine={false} tick={{ fill: '#9aa3ad', fontSize: 11 }} tickFormatter={(value) => `₹${value / 1000}k`} />
                    <Tooltip formatter={(value) => [`₹${Number(value).toLocaleString('en-IN')}`]} contentStyle={{ border: '1px solid #e9eeeb', borderRadius: 12, boxShadow: '0 8px 24px #1d35210d', fontSize: 12 }} />
                    <Area type="monotone" dataKey="purchases" stroke="#aab3c3" strokeWidth={2} fill="url(#purchaseFill)" />
                    <Area type="monotone" dataKey="sales" stroke="#39977e" strokeWidth={2.5} fill="url(#salesFill)" />
                  </AreaChart>
                </ResponsiveContainer>
              </div>
            </article>

            <article className="panel stock-panel">
              <div className="panel-heading"><div><h2>Stock health</h2><p>Current inventory status</p></div><button className="more-button" aria-label="More stock health options">···</button></div>
              <div className="stock-donut-wrap"><div className="stock-donut"><div className="donut-center"><strong>256</strong><span>Total items</span></div></div></div>
              <div className="stock-legend">
                <div><span><i className="legend-dot healthy-dot" /> In stock</span><strong>218 <small>85%</small></strong></div>
                <div><span><i className="legend-dot warning-dot" /> Low stock</span><strong>26 <small>10%</small></strong></div>
                <div><span><i className="legend-dot danger-dot" /> Out of stock</span><strong>12 <small>5%</small></strong></div>
              </div>
              <button className="text-link" onClick={() => setActivePage('Inventory')}>View inventory <ArrowUpRight size={15} /></button>
            </article>
          </section>

          <section className="bottom-grid">
            <article className="panel products-panel">
              <div className="panel-heading products-heading"><div><h2>{isDashboard ? 'Products to watch' : 'Product inventory'}</h2><p>{isDashboard ? 'A quick look at your recently updated products' : 'Search and review your product list'}</p></div><button className="text-link" onClick={() => setActivePage('Inventory')}>View all <ArrowUpRight size={15} /></button></div>
              <div className="table-scroll"><table><thead><tr><th>PRODUCT</th><th>SKU</th><th>STOCK</th><th>PRICE</th><th>STATUS</th></tr></thead><tbody>
                {filteredProducts.map((product) => <tr key={product.id}><td><div className="product-name-cell"><span className={`product-thumb ${product.color}`}><Package size={17} /></span><span><strong>{product.name}</strong><small>{product.category}</small></span></div></td><td className="sku-cell">{product.sku}</td><td><strong className="stock-number">{product.stock}</strong></td><td>₹{product.price.toLocaleString('en-IN')}</td><td><span className={`status-pill ${product.status === 'In stock' ? 'status-good' : product.status === 'Low stock' ? 'status-low' : 'status-out'}`}><i />{product.status}</span></td></tr>)}
                {filteredProducts.length === 0 && <tr><td colSpan="5" className="empty-state">No products match “{query}”. Try another search.</td></tr>}
              </tbody></table></div>
            </article>
            <article className="panel activity-panel">
              <div className="panel-heading"><div><h2>Recent activity</h2><p>Latest store updates</p></div><button className="more-button" aria-label="More activity options">···</button></div>
              <div className="activity-list">
                <div className="activity-item"><span className="activity-icon activity-green"><ArrowDownRight size={16} /></span><div><strong>Stock received</strong><p>Fresh produce · 24 units added</p><small>10 minutes ago</small></div></div>
                <div className="activity-item"><span className="activity-icon activity-blue"><ShoppingCart size={16} /></span><div><strong>New order placed</strong><p>Order #ORD-2841 · ₹2,450</p><small>45 minutes ago</small></div></div>
                <div className="activity-item"><span className="activity-icon activity-orange"><AlertTriangle size={16} /></span><div><strong>Low stock alert</strong><p>Organic Whole Milk · 12 left</p><small>2 hours ago</small></div></div>
                <div className="activity-item"><span className="activity-icon activity-purple"><Truck size={16} /></span><div><strong>Supplier updated</strong><p>Daily Needs Distributors</p><small>Yesterday</small></div></div>
              </div>
              <button className="text-link activity-link" onClick={() => setActivePage('Reports')}>See all activity <ArrowUpRight size={15} /></button>
            </article>
          </section>

            </>
          )}

          <footer className="page-footer"><span>© 2026 StockWise. Manage smarter, every day.</span><span><i className="footer-status" /> All systems operational <span className="footer-separator">·</span> <CalendarDays size={13} /> Demo workspace</span></footer>
          <p className="demo-note">Demo preview · The figures and activity shown here are sample data, not live store records.</p>
        </div>
      </main>

      {productMessage && <div className="supplier-toast"><span>{productMessage}</span></div>}
      {showAdd && <div className="modal-backdrop" onMouseDown={(event) => { if (event.target === event.currentTarget) setShowAdd(false) }}><form className="add-modal" onSubmit={addProduct}><div className="modal-heading"><div><span className="eyebrow">INVENTORY</span><h2>Add a product</h2><p>Enter the basic details to add it to your demo list.</p></div><button type="button" className="icon-button" onClick={() => setShowAdd(false)} aria-label="Close"><X size={19} /></button></div><label>Product name<input required autoFocus value={newProduct.name} onChange={(event) => setNewProduct({ ...newProduct, name: event.target.value })} placeholder="e.g. Almond Milk 1L" /></label><label>SKU<input required value={newProduct.sku} onChange={(event) => setNewProduct({ ...newProduct, sku: event.target.value })} placeholder="e.g. DAI-001" /></label><label>Category<input value={newProduct.category} onChange={(event) => setNewProduct({ ...newProduct, category: event.target.value })} placeholder="e.g. Beverages" /></label><div className="form-two"><label>Quantity in stock<input type="number" min="0" value={newProduct.stock} onChange={(event) => setNewProduct({ ...newProduct, stock: event.target.value })} placeholder="0" /></label><label>Unit price (₹)<input type="number" min="0" value={newProduct.price} onChange={(event) => setNewProduct({ ...newProduct, price: event.target.value })} placeholder="0" /></label></div><label>Supplier<select value={newProduct.supplier_id} onChange={(event) => setNewProduct({ ...newProduct, supplier_id: event.target.value })}><option value="">No supplier assigned</option>{suppliers.map((supplier) => <option key={supplier.id} value={supplier.id}>{supplier.name}</option>)}</select></label><div className="modal-actions"><button type="button" className="button button-secondary" onClick={() => setShowAdd(false)}>Cancel</button><button type="submit" className="button button-primary"><Plus size={16} /> Add product</button></div></form></div>}
    </div>
  )
}

export default App
