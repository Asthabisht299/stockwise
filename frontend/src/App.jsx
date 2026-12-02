import { useEffect, useMemo, useState } from 'react'
import { Activity, AlertTriangle, ArrowUpRight, Bell, Boxes, CalendarDays, ChevronDown, ChevronRight, CircleCheck, CircleHelp, ClipboardList, Download, FileBarChart, LayoutDashboard, Menu, Package, Pencil, Plus, RefreshCw, Save, Search, Settings, ShoppingCart, Trash2, Truck, X } from 'lucide-react'
import { Area, AreaChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts'
import './App.css'
import SuppliersPage from './components/SuppliersPage'
import api from './lib/api'

const sampleSales = [{day:'Mon',sales:4200,purchases:2800},{day:'Tue',sales:5100,purchases:3400},{day:'Wed',sales:3900,purchases:2500},{day:'Thu',sales:6200,purchases:4100},{day:'Fri',sales:5700,purchases:3600},{day:'Sat',sales:7600,purchases:4700},{day:'Sun',sales:6800,purchases:3900}]
const demoProducts = [
 {id:'PRD-1024',name:'Organic Whole Milk',category:'Dairy',sku:'DAI-001',stock:12,price:64,low_stock_threshold:15,color:'mint'},
 {id:'PRD-1023',name:'Basmati Rice 5kg',category:'Grains',sku:'GRA-014',stock:84,price:540,low_stock_threshold:15,color:'blue'},
 {id:'PRD-1022',name:'Cold Pressed Oil',category:'Essentials',sku:'ESS-032',stock:8,price:220,low_stock_threshold:15,color:'amber'},
 {id:'PRD-1021',name:'Fresh Orange Juice',category:'Beverages',sku:'BEV-008',stock:0,price:95,low_stock_threshold:15,color:'peach'},
 {id:'PRD-1020',name:'Whole Wheat Bread',category:'Bakery',sku:'BAK-003',stock:36,price:45,low_stock_threshold:15,color:'lavender'}
]
const navGroups = [
 {label:'WORKSPACE',items:[['Dashboard',LayoutDashboard],['Inventory',Package],['Orders & Sales',ShoppingCart],['Suppliers',Truck]]},
 {label:'INSIGHTS & SETUP',items:[['Reports',FileBarChart],['Settings',Settings]]}
]
const money = (v) => '₹' + Number(v || 0).toLocaleString('en-IN')
const statusFor = (p) => Number(p.stock) === 0 ? 'Out of stock' : Number(p.stock) <= Number(p.low_stock_threshold ?? 10) ? 'Low stock' : 'In stock'
const cell = (v) => '"' + String(v ?? '').replaceAll('"','""') + '"'

function App() {
 const [activePage,setActivePage] = useState('Dashboard')
 const [products,setProducts] = useState(demoProducts)
 const [suppliers,setSuppliers] = useState([])
 const [apiConnected,setApiConnected] = useState(false)
 const [loading,setLoading] = useState(true)
 const [mobileNav,setMobileNav] = useState(false)
 const [query,setQuery] = useState('')
 const [categoryFilter,setCategoryFilter] = useState('All categories')
 const [statusFilter,setStatusFilter] = useState('All status')
 const [showProductModal,setShowProductModal] = useState(false)
 const [editing,setEditing] = useState(null)
 const [productForm,setProductForm] = useState({name:'',sku:'',category:'',stock:'',price:'',supplier_id:''})
 const [message,setMessage] = useState('')
 const [notificationsOpen,setNotificationsOpen] = useState(false)
 const [workspaceOpen,setWorkspaceOpen] = useState(false)
 const [storeName,setStoreName] = useState(() => localStorage.getItem('stockwise-store') || 'Green Basket Store')
 const [adminName,setAdminName] = useState(() => localStorage.getItem('stockwise-admin') || 'Store Admin')
 const [settings,setSettings] = useState({storeName:'',adminName:'',email:''})
 const [orders,setOrders] = useState([])
 const [sale,setSale] = useState({productId:'',quantity:'1',customer:''})
 const [faqOpen,setFaqOpen] = useState(0)

 useEffect(() => {
  let cancelled = false
  Promise.all([api.get('/products'),api.get('/suppliers')]).then(([p,s]) => {
   if(cancelled) return
   setProducts((p.data.products || []).map(x => ({...x,id:String(x.id),price:Number(x.price),stock:Number(x.stock),color:'mint'})))
   setSuppliers(s.data.suppliers || [])
   setApiConnected(true)
  }).catch(() => { if(!cancelled) setApiConnected(false) }).finally(() => { if(!cancelled) setLoading(false) })
  return () => {cancelled=true}
 },[])
 useEffect(() => { if(activePage === 'Settings') setSettings({storeName,adminName,email:localStorage.getItem('stockwise-email') || ''}) },[activePage,storeName,adminName])

 const filtered = useMemo(() => products.filter(p => {
  const q = query.trim().toLowerCase()
  return (!q || [p.name,p.sku,p.category].some(v => String(v || '').toLowerCase().includes(q))) &&
   (categoryFilter === 'All categories' || p.category === categoryFilter) &&
   (statusFilter === 'All status' || statusFor(p) === statusFilter)
 }),[products,query,categoryFilter,statusFilter])
 const categories = ['All categories',...new Set(products.map(p => p.category).filter(Boolean))]
 const low = products.filter(p => statusFor(p) !== 'In stock')
 const inStock = products.filter(p => statusFor(p) === 'In stock').length
 const lowCount = products.filter(p => statusFor(p) === 'Low stock').length
 const outCount = products.filter(p => statusFor(p) === 'Out of stock').length
 const units = products.reduce((n,p) => n + Number(p.stock || 0),0)
 const value = products.reduce((n,p) => n + Number(p.stock || 0) * Number(p.price || 0),0)
 const notify = (s) => {setMessage(s);window.setTimeout(() => setMessage(''),3200)}
 const go = (page) => {setActivePage(page);setMobileNav(false);setNotificationsOpen(false);setWorkspaceOpen(false)}
 const refresh = async () => {
  try {const [p,s] = await Promise.all([api.get('/products'),api.get('/suppliers')]);setProducts((p.data.products || []).map(x=>({...x,id:String(x.id),price:Number(x.price),stock:Number(x.stock),color:'mint'})));setSuppliers(s.data.suppliers || []);setApiConnected(true);notify('Inventory refreshed from MySQL.')}
  catch {setApiConnected(false);notify('API unavailable. Check that the backend is running.')}
 }
 const exportCsv = () => {
  const rows = [['Product','SKU','Category','Unit price (INR)','Stock','Status','Supplier'],...filtered.map(p=>[p.name,p.sku,p.category,p.price,p.stock,statusFor(p),p.supplier_name || ''])]
  const blob = new Blob([rows.map(row=>row.map(cell).join(',')).join('\r\n')],{type:'text/csv;charset=utf-8;'})
  const url = URL.createObjectURL(blob);const a=document.createElement('a');a.href=url;a.download='stockwise-inventory.csv';a.click();URL.revokeObjectURL(url);notify('Inventory CSV exported.')
 }
 const adjustStock = async (id,change) => {
  const p=products.find(x=>x.id===String(id));if(!p || (change<0 && p.stock<=0)) return
  try {
   if(apiConnected){const {data}=await api.patch('/products/'+id+'/stock',{change});setProducts(old=>old.map(x=>x.id===String(id)?{...x,...data.product,id:String(data.product.id),price:Number(data.product.price),stock:Number(data.product.stock)}:x))}
   else {setProducts(old=>old.map(x=>x.id===String(id)?{...x,stock:Math.max(0,Number(x.stock)+change)}:x));notify('Demo stock adjusted for this session.')}
  } catch(e){notify(e.response?.data?.message || 'Could not update stock.');return false}
  return true
 }
 const openAdd = () => {setEditing(null);setProductForm({name:'',sku:'',category:'',stock:'',price:'',supplier_id:''});setShowProductModal(true)}
 const openEdit = (p) => {setEditing(p);setProductForm({...p,stock:String(p.stock),price:String(p.price),supplier_id:p.supplier_id ? String(p.supplier_id):''});setShowProductModal(true)}
 const saveProduct = async (e) => {
  e.preventDefault()
  const payload={name:productForm.name.trim(),sku:productForm.sku.trim(),category:productForm.category.trim() || 'Uncategorised',stock:Math.max(0,Number(productForm.stock)||0),price:Math.max(0,Number(productForm.price)||0),supplier_id:productForm.supplier_id?Number(productForm.supplier_id):null}
  if(!payload.name || !payload.sku){notify('Product name and SKU are required.');return}
  try {
   if(editing && apiConnected){const {data}=await api.put('/products/'+editing.id,payload);setProducts(old=>old.map(p=>p.id===String(editing.id)?{...p,...data.product,id:String(data.product.id)}:p));notify('Product updated in MySQL.')}
   else if(editing){setProducts(old=>old.map(p=>p.id===String(editing.id)?{...p,...payload}:p));notify('Demo product updated for this session.')}
   else if(apiConnected){const {data}=await api.post('/products',payload);setProducts(old=>[{...data.product,id:String(data.product.id),price:Number(data.product.price),stock:Number(data.product.stock),color:'blue'},...old]);notify('Product saved to MySQL.')}
   else {setProducts(old=>[{...payload,id:'DEMO-'+Date.now(),color:'blue'},...old]);notify('Product added to demo session.')}
   setShowProductModal(false);setEditing(null)
  } catch(e){notify(e.response?.data?.message || 'Could not save product. Check the details.')}
 }
 const deleteProduct = async (p) => {
  if(!window.confirm('Delete "'+p.name+'" from inventory?')) return
  try {if(apiConnected && !String(p.id).startsWith('DEMO-')) await api.delete('/products/'+p.id);setProducts(old=>old.filter(x=>x.id!==p.id));notify('Product deleted.')}
  catch(e){notify(e.response?.data?.message || 'Could not delete product.')}
 }
 const recordSale = async (e) => {
  e.preventDefault();const p=products.find(x=>x.id===sale.productId);const qty=Number(sale.quantity)
  if(!p || !Number.isInteger(qty) || qty<1 || qty>p.stock){notify('Select a product and a quantity available in stock.');return}
  const stockSaved = await adjustStock(p.id,-qty)
  if (stockSaved === false) return
  setOrders(old=>[{id:'ORD-'+String(Date.now()).slice(-6),customer:sale.customer.trim() || 'Walk-in customer',product:p.name,quantity:qty,total:p.price*qty,when:new Date().toLocaleString('en-IN')},...old])
  setSale({productId:'',quantity:'1',customer:''});notify('Sale recorded and inventory quantity adjusted. Order history is session-only.')
 }
 const saveSettings = (e) => {
  e.preventDefault();const sn=settings.storeName.trim() || 'My Store';const an=settings.adminName.trim() || 'Store Admin'
  setStoreName(sn);setAdminName(an);localStorage.setItem('stockwise-store',sn);localStorage.setItem('stockwise-admin',an);localStorage.setItem('stockwise-email',settings.email.trim());notify('Settings saved in this browser.')
 }

 return <div className="app-shell">
  {mobileNav && <button className="mobile-scrim" aria-label="Close menu" onClick={()=>setMobileNav(false)} />}
  <aside className={'sidebar '+(mobileNav?'sidebar-open':'')}>
   <div className="brand"><div className="brand-mark"><Boxes size={22}/></div><div><span className="brand-name">stockwise</span><span className="brand-caption">INVENTORY, SIMPLIFIED</span></div><button className="icon-button mobile-close" onClick={()=>setMobileNav(false)} aria-label="Close navigation"><X size={18}/></button></div>
   <button className="workspace-switcher" onClick={()=>setWorkspaceOpen(v=>!v)} aria-expanded={workspaceOpen}><span className="workspace-avatar">{storeName.charAt(0).toUpperCase()}</span><span className="workspace-copy"><strong>{storeName}</strong><span>Current workspace</span></span><ChevronDown size={15} className="muted-icon"/></button>
   {workspaceOpen && <div className="workspace-popover"><strong>{storeName}</strong><span>StockWise inventory workspace</span><button onClick={()=>go('Settings')}>Manage workspace settings <ChevronRight size={14}/></button></div>}
   <nav className="side-nav" aria-label="Main navigation">{navGroups.map(group=><div className="nav-group" key={group.label}><p className="nav-label">{group.label}</p>{group.items.map(([name,Icon])=><button key={name} className={'nav-link '+(activePage===name?'active':'')} onClick={()=>go(name)} aria-current={activePage===name?'page':undefined}><Icon size={18}/><span>{name}</span>{name==='Inventory'&&<span className="nav-count">{products.length}</span>}{name==='Orders & Sales'&&orders.length>0&&<span className="nav-count">{orders.length}</span>}</button>)}</div>)}</nav>
   <div className="sidebar-bottom"><div className="help-card"><div className="help-icon"><CircleHelp size={17}/></div><strong>Need a hand?</strong><p>Find quick answers about products, stock and suppliers.</p><button onClick={()=>go('Help center')}>Visit help center <ArrowUpRight size={14}/></button></div><button className="profile-row profile-button" onClick={()=>go('Settings')}><span className="profile-avatar">{adminName.charAt(0).toUpperCase()}</span><span className="profile-copy"><strong>{adminName}</strong><span>Workspace administrator</span></span><Settings size={17} className="muted-icon"/></button></div>
  </aside>
  <main className="main-area">
   <header className="topbar"><div className="breadcrumb"><button className="mobile-menu icon-button" onClick={()=>setMobileNav(true)} aria-label="Open navigation"><Menu size={20}/></button><span>Workspace</span><ChevronRight size={14}/><strong>{activePage}</strong></div><div className="topbar-actions">
    <button className={'connection-pill '+(apiConnected?'connection-online':'connection-demo')} onClick={refresh} title="Click to refresh data"><i/>{apiConnected?'Database connected':'Demo mode'}<RefreshCw size={12}/></button>
    <div className="global-search search-box"><Search size={16}/><input value={query} onChange={e=>setQuery(e.target.value)} onKeyDown={e=>{if(e.key==='Enter')go('Inventory')}} placeholder="Search products..." aria-label="Search products"/><kbd>Enter</kbd></div>
    <div className="notification-wrap"><button className="notification-button" aria-label="Notifications" aria-expanded={notificationsOpen} onClick={()=>setNotificationsOpen(v=>!v)}><Bell size={18}/>{low.length>0&&<i/>}</button>{notificationsOpen&&<div className="notification-popover"><div className="popover-title"><strong>Stock alerts</strong><span>{low.length} alerts</span></div>{low.length?low.slice(0,5).map(p=><button className="notification-item" key={p.id} onClick={()=>{setStatusFilter('Low stock');go('Inventory')}}><AlertTriangle size={16}/><span><strong>{p.name}</strong><small>{p.stock===0?'Out of stock':p.stock+' units remaining'}</small></span></button>):<p className="popover-empty"><CircleCheck size={17}/>All products are above their low-stock threshold.</p>}<button className="popover-footer" onClick={()=>go('Inventory')}>Review inventory <ArrowUpRight size={14}/></button></div>}</div>
    <button className="top-avatar top-avatar-button" onClick={()=>go('Settings')} aria-label="Open profile settings">{adminName.charAt(0).toUpperCase()}</button>
   </div></header>
   <div className="page-content">
    <section className="welcome-row"><div><div className="eyebrow"><span className="live-dot"/> YOUR STORE AT A GLANCE</div><h1>{activePage==='Dashboard'?'Good morning, '+adminName.split(' ')[0]:activePage}<span className="wave">✦</span></h1><p className="page-subtitle">{activePage==='Dashboard'?'Here’s what’s happening with your inventory today.':'Manage your store’s '+activePage.toLowerCase()+' in one place.'}</p></div><div className="welcome-actions"><button className="button button-secondary" onClick={exportCsv}><Download size={16}/> Export CSV</button>{(activePage==='Dashboard'||activePage==='Inventory')&&<button className="button button-primary" onClick={openAdd}><Plus size={17}/> Add product</button>}{activePage==='Orders & Sales'&&<button className="button button-primary" onClick={()=>document.getElementById('sale-form')?.scrollIntoView({behavior:'smooth'})}><Plus size={17}/> Record sale</button>}</div></section>

    {activePage==='Suppliers'?<SuppliersPage/>:<>
     {!['Settings','Help center'].includes(activePage)&&<section className="stats-grid">
      <article className="stat-card"><div className="stat-top"><span>Total products</span><span className="stat-icon icon-purple"><Package size={18}/></span></div><div className="stat-value">{products.length}<span className="stat-unit">SKUs</span></div><div className="stat-foot"><strong>{units.toLocaleString('en-IN')}</strong><span>total units in stock</span></div></article>
      <article className="stat-card"><div className="stat-top"><span>Inventory value</span><span className="stat-icon icon-green"><Boxes size={18}/></span></div><div className="stat-value">{money(value)}</div><div className="stat-foot"><span>Quantity × unit price</span></div></article>
      <article className="stat-card"><div className="stat-top"><span>Low stock</span><span className="stat-icon icon-orange"><AlertTriangle size={18}/></span></div><div className="stat-value">{lowCount}<span className="stat-unit">items</span></div><div className="stat-foot negative"><span>{outCount} out of stock</span></div></article>
      <article className="stat-card"><div className="stat-top"><span>Recorded sales</span><span className="stat-icon icon-blue"><ShoppingCart size={18}/></span></div><div className="stat-value">{orders.length}</div><div className="stat-foot"><span>Current browser session</span></div></article>
     </section>}

     {activePage==='Dashboard'&&<>
      <section className="overview-grid">
       <article className="panel chart-panel"><div className="panel-heading"><div><h2>Sales & purchases</h2><p>Illustrative weekly trend · sample data</p></div><span className="sample-label">SAMPLE</span></div><div className="chart-legend"><span><i className="legend-dot sales-dot"/> Sales</span><span><i className="legend-dot purchase-dot"/> Purchases</span><span className="chart-total">{money(42800)}<small>sample sales</small></span></div><div className="chart-wrap"><ResponsiveContainer width="100%" height="100%"><AreaChart data={sampleSales} margin={{top:10,right:8,left:-18,bottom:0}}><defs><linearGradient id="salesFill" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stopColor="#3b9b82" stopOpacity={.2}/><stop offset="95%" stopColor="#3b9b82" stopOpacity={0}/></linearGradient><linearGradient id="purchaseFill" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stopColor="#9da7bd" stopOpacity={.15}/><stop offset="95%" stopColor="#9da7bd" stopOpacity={0}/></linearGradient></defs><CartesianGrid stroke="#edf0f2" strokeDasharray="4 5" vertical={false}/><XAxis dataKey="day" axisLine={false} tickLine={false} tick={{fill:'#9aa3ad',fontSize:11}}/><YAxis axisLine={false} tickLine={false} tick={{fill:'#9aa3ad',fontSize:11}} tickFormatter={v=>'₹'+v/1000+'k'}/><Tooltip formatter={v=>[money(v)]}/><Area type="monotone" dataKey="purchases" stroke="#aab3c3" strokeWidth={2} fill="url(#purchaseFill)"/><Area type="monotone" dataKey="sales" stroke="#39977e" strokeWidth={2.5} fill="url(#salesFill)"/></AreaChart></ResponsiveContainer></div></article>
       <article className="panel stock-panel"><div className="panel-heading"><div><h2>Stock health</h2><p>Based on current product records</p></div><button className="more-button" onClick={()=>go('Inventory')} aria-label="Open inventory">···</button></div><div className="stock-donut-wrap"><div className="stock-donut" style={{background:'conic-gradient(#4c9c7d 0 '+(products.length?inStock/products.length*100:0)+'%,#e6b16f '+(products.length?inStock/products.length*100:0)+'% '+(products.length?(inStock+lowCount)/products.length*100:0)+'%,#df8d83 '+(products.length?(inStock+lowCount)/products.length*100:0)+'% 100%)'}}><div className="donut-center"><strong>{products.length}</strong><span>Products</span></div></div></div><div className="stock-legend"><div><span><i className="legend-dot healthy-dot"/> In stock</span><strong>{inStock}</strong></div><div><span><i className="legend-dot warning-dot"/> Low stock</span><strong>{lowCount}</strong></div><div><span><i className="legend-dot danger-dot"/> Out of stock</span><strong>{outCount}</strong></div></div><button className="text-link" onClick={()=>go('Inventory')}>View inventory <ArrowUpRight size={15}/></button></article>
      </section>
      <section className="bottom-grid"><article className="panel products-panel"><div className="panel-heading products-heading"><div><h2>Products to watch</h2><p>Current inventory records</p></div><button className="text-link" onClick={()=>go('Inventory')}>View all <ArrowUpRight size={15}/></button></div><ProductTable products={products.slice(0,5)} onEdit={openEdit} onDelete={deleteProduct} compact/></article><article className="panel activity-panel"><div className="panel-heading"><div><h2>Inventory alerts</h2><p>Products needing attention</p></div><Activity size={17}/></div><div className="activity-list">{low.length?low.slice(0,4).map(p=><div className="activity-item" key={p.id}><span className="activity-icon activity-orange"><AlertTriangle size={16}/></span><div><strong>{p.name}</strong><p>{p.stock===0?'Out of stock':p.stock+' units remaining'}</p><small>{statusFor(p)}</small></div></div>):<p className="empty-copy">No stock alerts. Your inventory looks healthy.</p>}</div><button className="text-link activity-link" onClick={()=>{setStatusFilter('Low stock');go('Inventory')}}>Review alerts <ArrowUpRight size={15}/></button></article></section>
     </>}

     {activePage==='Inventory'&&<section className="panel inventory-management"><div className="inventory-toolbar"><div><h2>All products <span className="inventory-total">{filtered.length} of {products.length}</span></h2><p>Search, edit and adjust your product stock.</p></div><div className="inventory-filters"><select value={categoryFilter} onChange={e=>setCategoryFilter(e.target.value)} aria-label="Filter by category">{categories.map(c=><option key={c}>{c}</option>)}</select><select value={statusFilter} onChange={e=>setStatusFilter(e.target.value)} aria-label="Filter by stock status"><option>All status</option><option>In stock</option><option>Low stock</option><option>Out of stock</option></select></div></div><div className="inventory-summary"><div><span className="summary-dot summary-green"/><strong>{inStock}</strong> In stock</div><div><span className="summary-dot summary-amber"/><strong>{lowCount}</strong> Low stock</div><div><span className="summary-dot summary-red"/><strong>{outCount}</strong> Out of stock</div></div>{loading?<div className="loading-state">Loading products…</div>:<ProductTable products={filtered} onEdit={openEdit} onDelete={deleteProduct} onAdjust={adjustStock}/>}<div className="inventory-footnote"><AlertTriangle size={14}/>{apiConnected?'Changes are saved to your StockWise MySQL database.':'Demo mode: changes are held in this browser session only.'}</div></section>}

     {activePage==='Orders & Sales'&&<section className="orders-layout"><article className="panel sale-panel" id="sale-form"><div className="panel-heading"><div><h2>Record a sale</h2><p>Choose an item and reduce its inventory quantity.</p></div><ShoppingCart size={18}/></div><form className="sale-form" onSubmit={recordSale}><label>Product<select required value={sale.productId} onChange={e=>setSale({...sale,productId:e.target.value})}><option value="">Select a product</option>{products.filter(p=>p.stock>0).map(p=><option key={p.id} value={p.id}>{p.name} · {p.stock} available</option>)}</select></label><label>Quantity<input required type="number" min="1" value={sale.quantity} onChange={e=>setSale({...sale,quantity:e.target.value})}/></label><label>Customer name (optional)<input value={sale.customer} onChange={e=>setSale({...sale,customer:e.target.value})} placeholder="Walk-in customer"/></label><button type="submit" className="button button-primary"><CircleCheck size={16}/> Confirm sale & update stock</button><p className="form-hint">Inventory quantity updates through the API when connected. Sales history is stored in this browser session only.</p></form></article><article className="panel order-history"><div className="panel-heading"><div><h2>Recent sales</h2><p>{orders.length} sales in this session</p></div></div>{orders.length?<div className="order-list">{orders.map(o=><div className="order-row" key={o.id}><div><strong>{o.id}</strong><span>{o.customer} · {o.product} × {o.quantity}</span><small>{o.when}</small></div><b>{money(o.total)}</b></div>)}</div>:<div className="empty-panel"><ShoppingCart size={26}/><strong>No sales recorded yet</strong><span>Confirmed sales will appear here.</span></div>}</article></section>}

     {activePage==='Reports'&&<section className="reports-layout"><article className="panel report-intro"><div className="report-icon"><FileBarChart size={22}/></div><h2>Inventory report</h2><p>Snapshot calculated from current product records. Export the detailed product list for Excel or Google Sheets.</p><button className="button button-primary" onClick={exportCsv}><Download size={16}/> Download inventory CSV</button></article><div className="report-metrics"><article className="panel"><span>Products tracked</span><strong>{products.length}</strong><small>Unique product records</small></article><article className="panel"><span>Total units</span><strong>{units.toLocaleString('en-IN')}</strong><small>Across all products</small></article><article className="panel"><span>Inventory value</span><strong>{money(value)}</strong><small>Quantity × unit price</small></article><article className="panel"><span>Needs attention</span><strong>{lowCount+outCount}</strong><small>Low or out of stock</small></article></div><article className="panel report-table"><div className="panel-heading"><div><h2>Stock summary</h2><p>Products requiring attention</p></div><button className="text-link" onClick={()=>go('Inventory')}>Open inventory <ArrowUpRight size={14}/></button></div>{low.length?<ProductTable products={low} onEdit={openEdit} onDelete={deleteProduct} compact/>:<p className="empty-copy">Nothing needs attention right now.</p>}</article></section>}

     {activePage==='Settings'&&<section className="panel settings-panel"><div className="panel-heading"><div><h2>Workspace settings</h2><p>Update the name and profile details shown in StockWise.</p></div><Settings size={18}/></div><form className="settings-form" onSubmit={saveSettings}><label>Business / workspace name<input required value={settings.storeName} onChange={e=>setSettings({...settings,storeName:e.target.value})} placeholder="Your store name"/></label><label>Administrator name<input required value={settings.adminName} onChange={e=>setSettings({...settings,adminName:e.target.value})} placeholder="Your name"/></label><label>Contact email<input type="email" value={settings.email} onChange={e=>setSettings({...settings,email:e.target.value})} placeholder="you@example.com"/></label><div className="settings-actions"><button type="submit" className="button button-primary"><Save size={16}/> Save settings</button><button type="button" className="button button-secondary" onClick={()=>setSettings({storeName,adminName,email:localStorage.getItem('stockwise-email')||''})}>Reset changes</button></div></form><p className="form-hint">Profile settings are stored locally in this browser. They are not cloud account or authentication settings.</p></section>}

     {activePage==='Help center'&&<section className="help-layout"><article className="panel help-welcome"><div className="help-hero-icon"><CircleHelp size={25}/></div><h2>How can we help?</h2><p>Quick answers to common StockWise tasks.</p><div className="help-contact"><span>Use the in-app guides below</span><span>Support contact can be added later</span></div></article><article className="panel faq-panel"><div className="panel-heading"><div><h2>Frequently asked questions</h2><p>Getting started with your inventory workspace</p></div></div>{[{q:'How do I add a product?',a:'Open Inventory and select Add product. Enter a product name, unique SKU, category, quantity and unit price. When the API is connected, it is saved in MySQL.'},{q:'How do I adjust stock?',a:'Use the + and − controls beside each product in Inventory. Adjustments are sent to the backend when the database is connected.'},{q:'How do suppliers work?',a:'Open Suppliers to add and manage supplier records. Assign a supplier while creating or editing a product.'},{q:'Why does the dashboard show sample sales?',a:'The sales and purchases chart is illustrative sample data. Product counts, stock quantities and inventory value are calculated from current product records.'},{q:'What happens if the database is offline?',a:'StockWise switches to demo mode. Demo changes are not saved to MySQL.'}].map((item,i)=><div className="faq-item" key={item.q}><button onClick={()=>setFaqOpen(faqOpen===i?-1:i)} aria-expanded={faqOpen===i}><span>{item.q}</span><ChevronDown size={17}/></button>{faqOpen===i&&<p>{item.a}</p>}</div>)}</article></section>}
    </>}
    <footer className="page-footer"><span>© 2026 StockWise · Manage smarter, every day.</span><span><i className="footer-status"/>{apiConnected?'Connected to MySQL':'Demo workspace'} <span className="footer-separator">·</span><CalendarDays size={13}/>{new Date().toLocaleDateString('en-IN')}</span></footer>
    <p className="demo-note">Dashboard chart uses illustrative sample data. Inventory records are {apiConnected?'connected to your database.':'currently in demo mode.'}</p>
   </div>
  </main>
  {message&&<div className="supplier-toast app-toast" role="status"><CircleCheck size={16}/>{message}</div>}
  {showProductModal&&<div className="modal-backdrop" onMouseDown={e=>{if(e.target===e.currentTarget){setShowProductModal(false);setEditing(null)}}}><form className="add-modal" onSubmit={saveProduct}><div className="modal-heading"><div><span className="eyebrow">INVENTORY</span><h2>{editing?'Edit product':'Add a product'}</h2><p>{editing?'Update the product details below.':'Add a new item to your inventory.'}</p></div><button type="button" className="icon-button" onClick={()=>{setShowProductModal(false);setEditing(null)}} aria-label="Close"><X size={19}/></button></div><label>Product name<input required autoFocus value={productForm.name} onChange={e=>setProductForm({...productForm,name:e.target.value})} placeholder="e.g. Almond Milk 1L"/></label><label>SKU<input required value={productForm.sku} onChange={e=>setProductForm({...productForm,sku:e.target.value})} placeholder="e.g. DAI-001"/></label><label>Category<input value={productForm.category} onChange={e=>setProductForm({...productForm,category:e.target.value})} placeholder="e.g. Beverages"/></label><div className="form-two"><label>Quantity in stock<input required type="number" min="0" value={productForm.stock} onChange={e=>setProductForm({...productForm,stock:e.target.value})} placeholder="0"/></label><label>Unit price (₹)<input required type="number" min="0" step="0.01" value={productForm.price} onChange={e=>setProductForm({...productForm,price:e.target.value})} placeholder="0"/></label></div><label>Supplier<select value={productForm.supplier_id} onChange={e=>setProductForm({...productForm,supplier_id:e.target.value})}><option value="">No supplier assigned</option>{suppliers.map(s=><option key={s.id} value={s.id}>{s.name}</option>)}</select></label><div className="modal-actions"><button type="button" className="button button-secondary" onClick={()=>{setShowProductModal(false);setEditing(null)}}>Cancel</button><button type="submit" className="button button-primary"><Save size={16}/>{editing?'Save changes':'Add product'}</button></div></form></div>}
 </div>
}

function ProductTable({products,onEdit,onDelete,onAdjust,compact=false}) {
 return <div className="table-scroll"><table className={compact?'compact-product-table':'inventory-table'}><thead><tr><th>PRODUCT</th><th>SKU</th><th>CATEGORY</th><th>UNIT PRICE</th><th>QUANTITY</th><th>STATUS</th>{!compact&&<th>ADJUST STOCK</th>}<th>ACTIONS</th></tr></thead><tbody>{products.map(p=><tr key={p.id}><td><div className="product-name-cell"><span className={'product-thumb '+(p.color||'mint')}><Package size={17}/></span><span><strong>{p.name}</strong><small>{p.id}</small></span></div></td><td className="sku-cell">{p.sku}</td><td>{p.category}</td><td>{money(p.price)}</td><td><strong className="stock-number">{p.stock}</strong></td><td><span className={'status-pill '+(statusFor(p)==='In stock'?'status-good':statusFor(p)==='Low stock'?'status-low':'status-out')}><i/>{statusFor(p)}</span></td>{!compact&&<td><div className="stock-adjust"><button type="button" disabled={Number(p.stock)<=0} onClick={()=>onAdjust(p.id,-1)} aria-label={'Remove one '+p.name}>−</button><button type="button" onClick={()=>onAdjust(p.id,1)} aria-label={'Add one '+p.name}>+</button></div></td>}<td><div className="row-actions"><button type="button" onClick={()=>onEdit(p)} aria-label={'Edit '+p.name} title="Edit"><Pencil size={14}/></button><button type="button" onClick={()=>onDelete(p)} aria-label={'Delete '+p.name} title="Delete"><Trash2 size={14}/></button></div></td></tr>)}{products.length===0&&<tr><td colSpan="8" className="empty-state">No products found. Try another search or add a product.</td></tr>}</tbody></table></div>
}
export default App
