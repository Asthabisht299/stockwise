import { useEffect, useMemo, useState } from 'react'
import { Building2, Check, CheckCircle2, ChevronDown, Download, Mail, MapPin, MoreHorizontal, Pencil, Phone, Plus, Search, Trash2, Truck, Users, X } from 'lucide-react'
import './SuppliersPage.css'

const starterSuppliers = [
  { id: 'SUP-001', name: 'Daily Needs Distributors', person: 'Rohit Sharma', email: 'orders@dailyneeds.in', phone: '+91 98710 22441', city: 'Dehradun', category: 'Groceries & essentials', status: 'Active', products: 18, lastOrder: '28 Nov 2026', initials: 'DN', tone: 'sage' },
  { id: 'SUP-002', name: 'Himalayan Fresh Farms', person: 'Meera Rawat', email: 'hello@himalayanfresh.in', phone: '+91 98102 66318', city: 'Rishikesh', category: 'Fresh produce', status: 'Active', products: 12, lastOrder: '27 Nov 2026', initials: 'HF', tone: 'peach' },
  { id: 'SUP-003', name: 'North Star Foods', person: 'Aman Kapoor', email: 'sales@northstarfoods.in', phone: '+91 98990 41027', city: 'Haridwar', category: 'Packaged foods', status: 'Active', products: 24, lastOrder: '25 Nov 2026', initials: 'NS', tone: 'blue' },
  { id: 'SUP-004', name: 'Pure Dairy Co.', person: 'Nidhi Bisht', email: 'supply@puredairy.in', phone: '+91 97605 88321', city: 'Dehradun', category: 'Dairy products', status: 'Inactive', products: 6, lastOrder: '12 Oct 2026', initials: 'PD', tone: 'lavender' },
  { id: 'SUP-005', name: 'Evergreen Packaging', person: 'Karan Mehta', email: 'team@evergreenpack.in', phone: '+91 98111 77205', city: 'Delhi', category: 'Packaging', status: 'Active', products: 9, lastOrder: '21 Nov 2026', initials: 'EP', tone: 'sand' },
]

const blankForm = { name: '', person: '', email: '', phone: '', city: '', category: '', status: 'Active' }

export default function SuppliersPage() {
  const [suppliers, setSuppliers] = useState(() => {
    try {
      const saved = localStorage.getItem('stockwise-suppliers')
      return saved ? JSON.parse(saved) : starterSuppliers
    } catch {
      return starterSuppliers
    }
  })
  const [search, setSearch] = useState('')
  const [filter, setFilter] = useState('All suppliers')
  const [modalOpen, setModalOpen] = useState(false)
  const [editing, setEditing] = useState(null)
  const [selected, setSelected] = useState(null)
  const [form, setForm] = useState(blankForm)
  const [savedMessage, setSavedMessage] = useState('')

  useEffect(() => {
    localStorage.setItem('stockwise-suppliers', JSON.stringify(suppliers))
  }, [suppliers])

  const visible = useMemo(() => suppliers.filter((supplier) => {
    const text = [supplier.name, supplier.person, supplier.email, supplier.city, supplier.category].join(' ').toLowerCase()
    return text.includes(search.toLowerCase()) && (filter === 'All suppliers' || supplier.status === filter)
  }), [suppliers, search, filter])

  const startAdd = () => { setEditing(null); setForm(blankForm); setModalOpen(true) }
  const startEdit = (supplier) => {
    setEditing(supplier)
    setForm({ name: supplier.name, person: supplier.person, email: supplier.email, phone: supplier.phone, city: supplier.city, category: supplier.category, status: supplier.status })
    setModalOpen(true)
  }

  const save = (event) => {
    event.preventDefault()
    const name = form.name.trim()
    if (!name) return
    if (editing) {
      const updated = { ...editing, ...form, name }
      setSuppliers((items) => items.map((item) => item.id === editing.id ? updated : item))
      setSelected((item) => item?.id === editing.id ? updated : item)
      setSavedMessage('Supplier details updated')
    } else {
      const initials = name.split(/\s+/).slice(0, 2).map((word) => word[0]).join('').toUpperCase()
      setSuppliers((items) => [{ ...form, name, id: 'SUP-' + String(Date.now()).slice(-5), products: 0, lastOrder: 'No orders yet', initials, tone: 'sage' }, ...items])
      setSavedMessage('Supplier added to your directory')
    }
    setModalOpen(false)
    setTimeout(() => setSavedMessage(''), 2600)
  }

  const remove = (supplier) => {
    if (!window.confirm('Remove ' + supplier.name + ' from your supplier directory?')) return
    setSuppliers((items) => items.filter((item) => item.id !== supplier.id))
    setSelected(null)
  }

  return (
    <div className="supplier-workspace">
      <div className="supplier-metrics">
        <article className="supplier-metric"><span className="metric-icon metric-slate"><Building2 size={18}/></span><div><small>Suppliers in directory</small><strong>{suppliers.length}</strong><span>Across your business</span></div></article>
        <article className="supplier-metric"><span className="metric-icon metric-green"><CheckCircle2 size={18}/></span><div><small>Active suppliers</small><strong>{suppliers.filter((s) => s.status === 'Active').length}</strong><span>Currently available</span></div></article>
        <article className="supplier-metric"><span className="metric-icon metric-blue"><Truck size={18}/></span><div><small>Products supplied</small><strong>{suppliers.reduce((sum, s) => sum + s.products, 0)}</strong><span>Linked across suppliers</span></div></article>
      </div>

      <section className="supplier-directory panel">
        <div className="directory-heading">
          <div><div className="directory-title-line"><h2>Supplier directory</h2><span className="directory-count">{suppliers.length}</span></div><p>Manage the people and businesses behind your stock.</p></div>
          <button className="button button-primary" onClick={startAdd}><Plus size={16}/> Add supplier</button>
        </div>
        <div className="directory-controls">
          <div className="supplier-search"><Search size={16}/><input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search by name, contact or city..." aria-label="Search suppliers"/>{search && <button onClick={() => setSearch('')} aria-label="Clear search"><X size={14}/></button>}</div>
          <label className="supplier-filter"><span>Show</span><select value={filter} onChange={(e) => setFilter(e.target.value)}><option>All suppliers</option><option>Active</option><option>Inactive</option></select><ChevronDown size={13}/></label>
        </div>
        <div className="supplier-table-scroll"><table className="supplier-table">
          <thead><tr><th>SUPPLIER</th><th>CONTACT</th><th>CATEGORY</th><th>PRODUCTS</th><th>LAST ORDER</th><th>STATUS</th><th></th></tr></thead>
          <tbody>{visible.map((supplier) => <tr key={supplier.id} onClick={() => setSelected(supplier)} className={selected?.id === supplier.id ? 'selected-supplier-row' : ''}>
            <td><div className="supplier-identity"><span className={'supplier-monogram tone-' + supplier.tone}>{supplier.initials}</span><span><strong>{supplier.name}</strong><small>{supplier.id}</small></span></div></td>
            <td><strong className="supplier-person">{supplier.person || '—'}</strong><small className="supplier-email">{supplier.email || 'No email added'}</small></td>
            <td><span className="supplier-category">{supplier.category || 'Uncategorised'}</span></td>
            <td><span className="supplier-products">{supplier.products}</span></td>
            <td className="supplier-date">{supplier.lastOrder}</td>
            <td><span className={'supplier-state ' + (supplier.status === 'Active' ? 'state-active' : 'state-inactive')}><i/>{supplier.status}</span></td>
            <td><button className="supplier-edit-button" aria-label={'Edit ' + supplier.name} onClick={(e) => { e.stopPropagation(); startEdit(supplier) }}><MoreHorizontal size={17}/></button></td>
          </tr>)}
          {visible.length === 0 && <tr><td colSpan="7"><div className="supplier-no-results"><Users size={22}/><strong>No suppliers found</strong><span>Try a different search or add a new supplier.</span></div></td></tr>}</tbody>
        </table></div>
        <div className="directory-footer"><span>Showing <strong>{visible.length}</strong> of <strong>{suppliers.length}</strong> suppliers</span><span>Click a row to view supplier details</span></div>
      </section>

      {selected && <div className="supplier-detail-backdrop" onClick={() => setSelected(null)}><aside className="supplier-detail-panel" onClick={(e) => e.stopPropagation()}>
        <div className="detail-panel-head"><span>SUPPLIER DETAILS</span><button className="supplier-close" onClick={() => setSelected(null)} aria-label="Close details"><X size={18}/></button></div>
        <div className="detail-company"><span className={'supplier-monogram detail-monogram tone-' + selected.tone}>{selected.initials}</span><h2>{selected.name}</h2><span className={'supplier-state ' + (selected.status === 'Active' ? 'state-active' : 'state-inactive')}><i/>{selected.status}</span><small>{selected.id}</small></div>
        <div className="detail-divider"/>
        <div className="detail-section-label">CONTACT INFORMATION</div>
        <div className="detail-info"><Users size={16}/><div><small>Contact person</small><strong>{selected.person || 'Not provided'}</strong></div></div>
        <div className="detail-info"><Mail size={16}/><div><small>Email address</small><strong>{selected.email || 'Not provided'}</strong></div></div>
        <div className="detail-info"><Phone size={16}/><div><small>Phone number</small><strong>{selected.phone || 'Not provided'}</strong></div></div>
        <div className="detail-info"><MapPin size={16}/><div><small>Location</small><strong>{selected.city || 'Not provided'}</strong></div></div>
        <div className="detail-divider"/>
        <div className="detail-section-label">SUPPLY OVERVIEW</div>
        <div className="detail-info"><Building2 size={16}/><div><small>Product category</small><strong>{selected.category || 'Not specified'}</strong></div></div>
        <div className="detail-info"><Truck size={16}/><div><small>Products linked</small><strong>{selected.products} products</strong></div></div>
        <div className="detail-info"><Check size={16}/><div><small>Last order</small><strong>{selected.lastOrder}</strong></div></div>
        <div className="detail-actions"><button className="button button-secondary" onClick={() => startEdit(selected)}><Pencil size={14}/> Edit supplier</button><button className="detail-remove" onClick={() => remove(selected)}><Trash2 size={15}/> Remove</button></div>
      </aside></div>}

      {modalOpen && <div className="supplier-modal-overlay" onMouseDown={(e) => { if (e.target === e.currentTarget) setModalOpen(false) }}><form className="supplier-form-modal" onSubmit={save}>
        <div className="supplier-modal-heading"><div><span>SUPPLIER DIRECTORY</span><h2>{editing ? 'Edit supplier' : 'Add a supplier'}</h2><p>{editing ? 'Keep this supplier’s information up to date.' : 'Add a business you source products from.'}</p></div><button type="button" className="supplier-close" onClick={() => setModalOpen(false)} aria-label="Close"><X size={18}/></button></div>
        <label className="supplier-form-field">Business name <b>*</b><input required autoFocus value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} placeholder="e.g. Sunrise Wholesale Traders"/></label>
        <label className="supplier-form-field">Contact person<input value={form.person} onChange={(e) => setForm({ ...form, person: e.target.value })} placeholder="Full name"/></label>
        <div className="supplier-form-grid"><label className="supplier-form-field">Email address<input type="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} placeholder="name@company.com"/></label><label className="supplier-form-field">Phone number<input type="tel" value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} placeholder="+91 98765 43210"/></label></div>
        <div className="supplier-form-grid"><label className="supplier-form-field">City<input value={form.city} onChange={(e) => setForm({ ...form, city: e.target.value })} placeholder="e.g. Dehradun"/></label><label className="supplier-form-field">Product category<input value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })} placeholder="e.g. Dairy products"/></label></div>
        <label className="supplier-form-field">Status<select value={form.status} onChange={(e) => setForm({ ...form, status: e.target.value })}><option>Active</option><option>Inactive</option></select></label>
        <div className="supplier-modal-actions"><button type="button" className="button button-secondary" onClick={() => setModalOpen(false)}>Cancel</button><button type="submit" className="button button-primary">{editing ? 'Save changes' : <><Plus size={15}/> Add supplier</>}</button></div>
      </form></div>}
      {savedMessage && <div className="supplier-toast"><CheckCircle2 size={17}/>{savedMessage}</div>}
      <div className="supplier-demo-note"><span/> Sample supplier records · Your edits are saved in this browser. They are not synced to the database yet.</div>
    </div>
  )
}
