   'use client';

import { useState } from 'react'
import api from './api/axios'
import './App.css'

export default function App() {
  const [view, setView] = useState('landing')
  const [projects, setProjects] = useState([])
  const [selectedProject, setSelectedProject] = useState(null)
  const [loading, setLoading] = useState(false)
  const [message, setMessage] = useState('')

  // Vendor states
  const [vendorName, setVendorName] = useState('')
  const [vendorEmail, setVendorEmail] = useState('')
  const [vendorPhone, setVendorPhone] = useState('')
  const [vendorProjects, setVendorProjects] = useState([])
  const [selectedVendorProject, setSelectedVendorProject] = useState(null)
  const [selectedVendorLot, setSelectedVendorLot] = useState(null)
  const [vendorQuoteItems, setVendorQuoteItems] = useState([])
  const [vendorNotes, setVendorNotes] = useState('')
  const [vendorQuotes, setVendorQuotes] = useState([])
  const [allVendorQuotes, setAllVendorQuotes] = useState([])
  const [selectedQuoteDetail, setSelectedQuoteDetail] = useState(null)
  const [allowedLots, setAllowedLots] = useState([])

  // Step 1 - Project Info
  const [projectName, setProjectName] = useState('')
  const [projectType, setProjectType] = useState('consultation')

  // Step 2 - Lots
  const [lots, setLots] = useState([])
  const [lotId, setLotId] = useState('')
  const [lotName, setLotName] = useState('')

  // Step 3 - Items
  const [currentLotIndex, setCurrentLotIndex] = useState(0)
  const [itemForm, setItemForm] = useState({
    numLot: '',
    designation: '',
    quantity: '',
    price: ''
  })

  // ===== LOT MANAGEMENT =====
  const handleAddLot = (e) => {
    e.preventDefault()
    if (!lotId.trim() || !lotName.trim()) {
      setMessage('Please fill in all fields')
      return
    }
    const newLot = {
      lotId: parseInt(lotId),
      lotName,
      items: []
    }
    setLots([...lots, newLot])
    setLotId('')
    setLotName('')
    setMessage('')
  }

  const handleRemoveLot = (index) => {
    setLots(lots.filter((_, i) => i !== index))
  }

  // ===== ITEM MANAGEMENT =====
  const handleAddItem = (e) => {
    e.preventDefault()
    const { numLot, designation, quantity, price } = itemForm

    if (!numLot.trim() || !designation.trim() || !quantity || !price) {
      setMessage('Please fill in all item fields')
      return
    }

    if (parseFloat(quantity) <= 0 || parseFloat(price) <= 0) {
      setMessage('Quantity and price must be greater than zero')
      return
    }

    const newItem = {
      numLot: parseInt(numLot),
      designation,
      quantity: parseFloat(quantity),
      price: parseFloat(price),
      montant: parseFloat(quantity) * parseFloat(price)
    }

    const updatedLots = [...lots]
    updatedLots[currentLotIndex].items.push(newItem)
    setLots(updatedLots)
    setItemForm({ numLot: '', designation: '', quantity: '', price: '' })
    setMessage('')
  }

  const handleRemoveItem = (itemIndex) => {
    const updatedLots = [...lots]
    updatedLots[currentLotIndex].items.splice(itemIndex, 1)
    setLots(updatedLots)
  }

  // ===== CALCULATE TOTALS =====
  const calculateLotTotal = () => {
    if (!lots[currentLotIndex]) return 0
    return lots[currentLotIndex].items.reduce((sum, item) => sum + (item.montant || 0), 0)
  }

  const calculateGrandTotal = () => {
    return lots.reduce((sum, lot) => {
      return sum + lot.items.reduce((lotSum, item) => lotSum + (item.montant || 0), 0)
    }, 0)
  }

  const calculateProjectTotal = (projectLots) => {
    return projectLots.reduce((sum, lot) => {
      return sum + lot.items.reduce((lotSum, item) => lotSum + (item.montant || 0), 0)
    }, 0)
  }

  // ===== VENDOR HANDLERS =====
  const handleFetchVendorProjects = async () => {
    setLoading(true)
    setMessage('')
    try {
      const response = await api.get('/vendor/projects')
      setVendorProjects(response.data)
      setView('vendor-projects')
    } catch (error) {
      setMessage('Error fetching projects: ' + error.message)
    } finally {
      setLoading(false)
    }
  }

  const handleVendorSelectProject = (project) => {
    setSelectedVendorProject(project)
    setAllowedLots(project.lots || [])
    setView('vendor-project-details')
  }

  const handleVendorSelectLot = (lot) => {
    // Check if lot is in allowed lots
    if (allowedLots.length > 0 && !allowedLots.find(allowedLot => allowedLot.lotId === lot.lotId)) {
      setMessage('This lot is not available for bidding. Please select from available lots.')
      return
    }
    // Initialize quote items from lot items
    const items = lot.items.map(item => ({
      numLot: item.numLot,
      designation: item.designation,
      quantity: item.quantity,
      vendorPrice: '',
      vendorDescription: ''
    }))
    setVendorQuoteItems(items)
    setSelectedVendorLot(lot)
    setView('vendor-quote-form')
  }

  const handleVendorSelectProjectWithRestriction = (project) => {
    setSelectedVendorProject(project)
    // Set allowed lots - currently all lots are allowed
    // You can modify this to restrict specific lots
    setAllowedLots(project.lots || [])
    setView('vendor-project-details')
  }

  const handleVendorPriceChange = (index, field, value) => {
    const updatedItems = [...vendorQuoteItems]
    updatedItems[index][field] = value
    setVendorQuoteItems(updatedItems)
  }

  const handleSubmitVendorQuote = async (e) => {
    e.preventDefault()

    if (!vendorName.trim() || !vendorEmail.trim()) {
      setMessage('Please enter vendor name and email')
      return
    }

    if (!vendorQuoteItems.every(item => item.vendorPrice && parseFloat(item.vendorPrice) > 0)) {
      setMessage('Please fill in all prices (must be greater than 0)')
      return
    }

    setLoading(true)
    setMessage('')

    try {
      // Calculate total price first
      const totalPrice = vendorQuoteItems.reduce((sum, item) => {
        return sum + (parseFloat(item.vendorPrice) * item.quantity)
      }, 0)

      const quoteData = {
        projectId: selectedVendorProject._id,
        lotId: selectedVendorLot.lotId,
        vendorName,
        vendorEmail,
        vendorPhone,
        items: vendorQuoteItems.map(item => ({
          ...item,
          vendorPrice: parseFloat(item.vendorPrice),
          vendorMontant: parseFloat(item.vendorPrice) * item.quantity
        })),
        totalPrice: totalPrice,
        notes: vendorNotes
      }

      console.log('📤 Submitting vendor quote:', quoteData)
      const response = await api.post('/vendor/quote', quoteData)
      console.log('✅ Quote submitted:', response.data)

      setMessage('Quote submitted successfully!')
      setTimeout(() => {
        setVendorName('')
        setVendorEmail('')
        setVendorPhone('')
        setVendorQuoteItems([])
        setVendorNotes('')
        setSelectedVendorLot(null)
        setSelectedVendorProject(null)
        setView('landing')
      }, 1500)
    } catch (error) {
      setMessage('Error submitting quote: ' + error.message)
    } finally {
      setLoading(false)
    }
  }

  // ===== VENDOR DASHBOARD =====
  const handleOpenVendorDashboard = async () => {
    setLoading(true)
    setMessage('')
    try {
      // Fetch both projects and quotes
      const [projectsResponse, quotesResponse] = await Promise.all([
        api.get('/vendor/projects'),
        api.get('/vendor/quotes')
      ])
      setVendorProjects(projectsResponse.data)
      setVendorQuotes(quotesResponse.data)
      setView('vendor-dashboard')
    } catch (error) {
      setMessage('Error loading dashboard: ' + error.message)
    } finally {
      setLoading(false)
    }
  }

  // ===== ADMIN VENDOR QUOTES VIEW =====
  const handleViewVendorQuotes = async () => {
    setLoading(true)
    setMessage('')
    try {
      const response = await api.get('/vendor/quotes')
      setAllVendorQuotes(response.data)
      setView('admin-vendor-quotes')
    } catch (error) {
      setMessage('Error fetching vendor quotes: ' + error.message)
    } finally {
      setLoading(false)
    }
  }

  const handleViewQuoteDetail = (quote) => {
    setSelectedQuoteDetail(quote)
    setView('admin-quote-detail')
  }

  const handleUpdateQuoteStatus = async (quoteId, newStatus) => {
    setLoading(true)
    setMessage('')
    try {
      await api.put(`/vendor/quotes/${quoteId}/status`, { status: newStatus })
      setMessage(`Quote status updated to ${newStatus}!`)
      // Refresh the quotes list
      const response = await api.get('/vendor/quotes')
      setAllVendorQuotes(response.data)
      if (selectedQuoteDetail) {
        const updated = response.data.find(q => q._id === quoteId)
        setSelectedQuoteDetail(updated)
      }
      setTimeout(() => setMessage(''), 3000)
    } catch (error) {
      setMessage('Error updating quote status: ' + error.message)
    } finally {
      setLoading(false)
    }
  }

  // ===== SUBMIT PROJECT =====
  const handleSubmitProject = async (e) => {
    e.preventDefault()

    if (!projectName.trim()) {
      setMessage('Please enter project name')
      return
    }

    if (lots.length === 0) {
      setMessage('Please add at least one lot')
      return
    }

    if (lots.some(lot => lot.items.length === 0)) {
      setMessage('Please add items to each lot')
      return
    }

    setLoading(true)
    setMessage('')

    try {
      const dataToSend = {
        projectName,
        type: projectType,
        lots
      }

      console.log('📤 Sending:', dataToSend)
      const response = await api.post('/projects', dataToSend)
      console.log('✅ Response:', response.data)

      setMessage('Project created successfully!')
      resetForm()
      setView('menu')
      setTimeout(() => setMessage(''), 3000)
    } catch (err) {
      console.error('❌ Error:', err)
      setMessage('Error: ' + (err.response?.data?.message || err.message || 'Connection failed'))
    } finally {
      setLoading(false)
    }
  }

  // ===== FETCH PROJECTS =====
  const handleFetchProjects = async () => {
    setLoading(true)
    setMessage('')

    try {
      console.log('📤 Fetching projects...')
      const response = await api.get('/projects')
      console.log('✅ Projects:', response.data)
      setProjects(response.data.data.projects || [])
      setView('list')
    } catch (err) {
      console.error('❌ Error:', err)
      setMessage('Error fetching projects: ' + (err.message || 'Connection failed'))
    } finally {
      setLoading(false)
    }
  }

  // ===== VIEW PROJECT DETAILS =====
  const handleViewProject = (project) => {
    setSelectedProject(project)
    setView('details')
  }

  // ===== RESET FORM =====
  const resetForm = () => {
    setProjectName('')
    setProjectType('consultation')
    setLots([])
    setLotId('')
    setLotName('')
    setCurrentLotIndex(0)
    setItemForm({ numLot: '', designation: '', quantity: '', price: '' })
    setMessage('')
  }

  const handleCancel = () => {
    resetForm()
    setView('menu')
  }

  // Current lot
  const currentLot = lots[currentLotIndex] || {}

  return (
    <div className="container">
      <header className="header">
        <h1>Project Management System</h1>
        <p>Create and manage your projects step by step</p>
      </header>

      {message && <div className={`alert ${message.includes('Error') ? 'alert-error' : 'alert-success'}`}>{message}</div>}

      {/* LANDING PAGE */}
      {view === 'landing' && (
        <div className="landing">
          <div className="landing-content">
            <div className="landing-hero">
              <h1 className="hero-title">Project Management System</h1>
              <p className="hero-subtitle">Professional Project Planning & Budget Management Solution</p>
              <p className="hero-description">
                Organize your projects with precision. Manage multiple lots, track items, and control budgets 
                with our intuitive project management platform.
              </p>
              <button className="btn btn-primary btn-large" onClick={() => setView('menu')}>
                Get Started
              </button>
            </div>

            <div className="landing-features">
              <div className="feature">
                <div className="feature-icon">📋</div>
                <h3>Organize Projects</h3>
                <p>Create structured projects with multiple lots and detailed item tracking</p>
              </div>
              <div className="feature">
                <div className="feature-icon">💰</div>
                <h3>Budget Control</h3>
                <p>Track costs, calculate totals automatically, and manage project budgets</p>
              </div>
              <div className="feature">
                <div className="feature-icon">📊</div>
                <h3>View Details</h3>
                <p>Access comprehensive project summaries and detailed breakdown reports</p>
              </div>
              <div className="feature">
                <div className="feature-icon">⚡</div>
                <h3>Fast & Easy</h3>
                <p>Intuitive 3-step process to create and manage your projects efficiently</p>
              </div>
            </div>

            <div className="landing-stats">
              <div className="stat">
                <h2 className="stat-number">3</h2>
                <p>Simple Steps</p>
              </div>
              <div className="stat">
                <h2 className="stat-number">∞</h2>
                <p>Projects</p>
              </div>
              <div className="stat">
                <h2 className="stat-number">100%</h2>
                <p>Control</p>
              </div>
            </div>

            <div className="landing-cta">
              <p>Ready to manage your projects professionally?</p>
              <button className="btn btn-success btn-large" onClick={() => setView('menu')}>
                Start Now
              </button>
              <p className="landing-divider">OR</p>
              <button className="btn btn-info btn-large" onClick={handleOpenVendorDashboard}>
                🏢 Vendor Portal
              </button>
            </div>
          </div>
        </div>
      )}

      {message && <div className={`alert ${message.includes('Error') ? 'alert-error' : 'alert-success'}`}>{message}</div>}

      {/* MENU VIEW */}
      {view === 'menu' && (
        <div className="card">
          <h2>What would you like to do?</h2>
          <div className="button-group">
            <button className="btn btn-primary" onClick={() => { resetForm(); setView('create'); }}>
              ➕ Create New Project
            </button>
            <button className="btn btn-secondary" onClick={handleFetchProjects} disabled={loading}>
              📋 View All Projects
            </button>
            <button className="btn btn-info" onClick={handleViewVendorQuotes} disabled={loading}>
              🏢 View Vendor Quotes
            </button>
          </div>
        </div>
      )}

      {/* CREATE PROJECT VIEW */}
      {view === 'create' && (
        <div className="card">
          <h2>Create New Project</h2>

          {/* Step 1: Project Info */}
          <section className="section">
            <h3>Step 1: Project Information</h3>
            <form onSubmit={(e) => e.preventDefault()}>
              <div className="form-group">
                <label>Project Name *</label>
                <input
                  type="text"
                  value={projectName}
                  onChange={(e) => setProjectName(e.target.value)}
                  placeholder="Enter project name"
                  className="input"
                />
              </div>

              <div className="form-group">
                <label>Project Type *</label>
                <select value={projectType} onChange={(e) => setProjectType(e.target.value)} className="input">
                  <option value="consultation">Consultation</option>
                  <option value="bon_commande">Purchase Order</option>
                </select>
              </div>
            </form>
          </section>

          {/* Step 2: Add Lots */}
          <section className="section">
            <h3>Step 2: Add Lots</h3>
            <form onSubmit={handleAddLot}>
              <div className="form-row">
                <div className="form-group">
                  <label>Lot Number</label>
                  <input
                    type="number"
                    value={lotId}
                    onChange={(e) => setLotId(e.target.value)}
                    placeholder="1, 2, 3..."
                    className="input"
                    min="1"
                  />
                </div>
                <div className="form-group">
                  <label>Lot Name</label>
                  <input
                    type="text"
                    value={lotName}
                    onChange={(e) => setLotName(e.target.value)}
                    placeholder="Lot name"
                    className="input"
                  />
                </div>
                <button type="submit" className="btn btn-small">Add Lot</button>
              </div>
            </form>

            {lots.length > 0 && (
              <div className="lots-list">
                <h4>Added Lots ({lots.length}):</h4>
                <div className="tabs">
                  {lots.map((lot, idx) => (
                    <div key={idx} className="tab-item">
                      <button
                        className={`tab-button ${idx === currentLotIndex ? 'active' : ''}`}
                        onClick={() => setCurrentLotIndex(idx)}
                      >
                        Lot {lot.lotId} ({lot.items.length})
                      </button>
                      <button className="btn-remove" onClick={() => handleRemoveLot(idx)}>×</button>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </section>

          {/* Step 3: Add Items */}
          {lots.length > 0 && (
            <section className="section">
              <h3>Step 3: Add Items to Lot {currentLot.lotId}</h3>
              <form onSubmit={handleAddItem}>
                <div className="form-row">
                  <input
                    type="number"
                    placeholder="Item #"
                    value={itemForm.numLot}
                    onChange={(e) => setItemForm({ ...itemForm, numLot: e.target.value })}
                    className="input"
                    min="1"
                  />
                  <input
                    type="text"
                    placeholder="Description"
                    value={itemForm.designation}
                    onChange={(e) => setItemForm({ ...itemForm, designation: e.target.value })}
                    className="input"
                  />
                  <input
                    type="number"
                    placeholder="Quantity"
                    value={itemForm.quantity}
                    onChange={(e) => setItemForm({ ...itemForm, quantity: e.target.value })}
                    className="input"
                    step="0.01"
                    min="0"
                  />
                  <input
                    type="number"
                    placeholder="Price"
                    value={itemForm.price}
                    onChange={(e) => setItemForm({ ...itemForm, price: e.target.value })}
                    className="input"
                    step="0.01"
                    min="0"
                  />
                  <button type="submit" className="btn btn-small">Add Item</button>
                </div>
              </form>

              {currentLot.items && currentLot.items.length > 0 && (
                <table className="table">
                  <thead>
                    <tr>
                      <th>#</th>
                      <th>Description</th>
                      <th>Quantity</th>
                      <th>Price</th>
                      <th>Total</th>
                      <th>Action</th>
                    </tr>
                  </thead>
                  <tbody>
                    {currentLot.items.map((item, idx) => (
                      <tr key={idx}>
                        <td>{item.numLot}</td>
                        <td>{item.designation}</td>
                        <td>{item.quantity}</td>
                        <td>${item.price.toFixed(2)}</td>
                        <td>${item.montant.toFixed(2)}</td>
                        <td>
                          <button className="btn-delete" onClick={() => handleRemoveItem(idx)}>Delete</button>
                        </td>
                      </tr>
                    ))}
                    <tr className="total-row">
                      <td colSpan="4"><strong>Lot Total:</strong></td>
                      <td><strong>${calculateLotTotal().toFixed(2)}</strong></td>
                      <td></td>
                    </tr>
                  </tbody>
                </table>
              )}
            </section>
          )}

          {/* Summary */}
          {calculateGrandTotal() > 0 && (
            <div className="summary">
              <h3>Project Summary</h3>
              <p><strong>Project:</strong> {projectName}</p>
              <p><strong>Type:</strong> {projectType === 'consultation' ? 'Consultation' : 'Purchase Order'}</p>
              <p><strong>Number of Lots:</strong> {lots.length}</p>
              <p><strong>Number of Items:</strong> {lots.reduce((sum, lot) => sum + lot.items.length, 0)}</p>
              <p className="grand-total"><strong>Grand Total:</strong> ${calculateGrandTotal().toFixed(2)}</p>
            </div>
          )}

          {/* Actions */}
          <div className="button-group">
            <button className="btn btn-secondary" onClick={handleCancel}>Cancel</button>
            <button
              className="btn btn-success"
              onClick={handleSubmitProject}
              disabled={loading || calculateGrandTotal() === 0}
            >
              {loading ? 'Creating...' : '✅ Create Project'}
            </button>
          </div>
        </div>
      )}

      {/* LIST PROJECTS VIEW */}
      {view === 'list' && (
        <div className="card">
          <div className="list-header">
            <h2>Project Dashboard</h2>
            <div className="dashboard-controls">
              <button className="btn btn-primary" onClick={handleFetchProjects} disabled={loading}>
                {loading ? 'Loading...' : 'Refresh'}
              </button>
              <button className="btn btn-secondary" onClick={() => setView('menu')}>Back to Menu</button>
            </div>
          </div>

          {/* DASHBOARD STATISTICS */}
          {projects.length > 0 && (
            <div className="dashboard-stats">
              <div className="stat-card">
                <div className="stat-icon">📊</div>
                <div className="stat-content">
                  <h3>Total Projects</h3>
                  <p className="stat-value">{projects.length}</p>
                </div>
              </div>
              <div className="stat-card">
                <div className="stat-icon">📋</div>
                <div className="stat-content">
                  <h3>Total Lots</h3>
                  <p className="stat-value">{projects.reduce((sum, p) => sum + (p.lots?.length || 0), 0)}</p>
                </div>
              </div>
              <div className="stat-card">
                <div className="stat-icon">📦</div>
                <div className="stat-content">
                  <h3>Total Items</h3>
                  <p className="stat-value">{projects.reduce((sum, p) => sum + (p.lots || []).reduce((lotSum, lot) => lotSum + (lot.items?.length || 0), 0), 0)}</p>
                </div>
              </div>
              <div className="stat-card">
                <div className="stat-icon">💰</div>
                <div className="stat-content">
                  <h3>Total Budget</h3>
                  <p className="stat-value">${projects.reduce((sum, p) => sum + calculateProjectTotal(p.lots || []), 0).toFixed(2)}</p>
                </div>
              </div>
            </div>
          )}

          {/* PROJECTS TABLE */}
          {projects.length === 0 ? (
            <div className="empty-state">
              <p className="empty">No projects created yet</p>
              <button className="btn btn-primary" onClick={() => setView('menu')}>Create Your First Project</button>
            </div>
          ) : (
            <table className="table projects-table">
              <thead>
                <tr>
                  <th>Project Name</th>
                  <th>Type</th>
                  <th>Lots</th>
                  <th>Items</th>
                  <th>Total Amount</th>
                  <th>Created</th>
                  <th>Action</th>
                </tr>
              </thead>
              <tbody>
                {projects.map((project, idx) => {
                  const totalAmount = calculateProjectTotal(project.lots || [])
                  const totalItems = (project.lots || []).reduce((sum, lot) => sum + (lot.items || []).length, 0)
                  const createdDate = new Date(project.createdAt).toLocaleDateString('en-US', {
                    year: 'numeric',
                    month: 'short',
                    day: 'numeric'
                  })
                  
                  return (
                    <tr key={idx} className="project-row">
                      <td><strong>{project.projectName}</strong></td>
                      <td><span className={`badge ${project.type === 'consultation' ? 'badge-info' : 'badge-warning'}`}>{project.type === 'consultation' ? 'Consultation' : 'Purchase Order'}</span></td>
                      <td><strong>{project.lots?.length || 0}</strong></td>
                      <td>{totalItems}</td>
                      <td><strong className="amount">${totalAmount.toFixed(2)}</strong></td>
                      <td>{createdDate}</td>
                      <td>
                        <button className="btn-view" onClick={() => handleViewProject(project)}>👁️ View</button>
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          )}
        </div>
      )}

      {/* PROJECT DETAILS VIEW */}
      {view === 'details' && selectedProject && (
        <div className="card details-card">
          <div className="details-header">
            <h2>{selectedProject.projectName}</h2>
            <button className="btn btn-secondary" onClick={() => setView('list')}>← Back to Projects</button>
          </div>

          {/* PROJECT OVERVIEW */}
          <div className="project-overview">
            <div className="overview-item">
              <label>Project Type</label>
              <p className={`badge ${selectedProject.type === 'consultation' ? 'badge-info' : 'badge-warning'}`}>
                {selectedProject.type === 'consultation' ? 'Consultation' : 'Purchase Order'}
              </p>
            </div>
            <div className="overview-item">
              <label>Created Date</label>
              <p>{new Date(selectedProject.createdAt).toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' })}</p>
            </div>
            <div className="overview-item">
              <label>Total Items</label>
              <p><strong>{(selectedProject.lots || []).reduce((sum, lot) => sum + (lot.items?.length || 0), 0)}</strong></p>
            </div>
            <div className="overview-item">
              <label>Total Amount</label>
              <p className="amount"><strong>${calculateProjectTotal(selectedProject.lots || []).toFixed(2)}</strong></p>
            </div>
          </div>

          {/* LOTS AND ITEMS DETAILS */}
          {selectedProject.lots && selectedProject.lots.length > 0 ? (
            <div className="details-section">
              {selectedProject.lots.map((lot, lotIdx) => {
                const lotTotal = (lot.items || []).reduce((sum, item) => sum + (item.montant || 0), 0)
                
                return (
                  <div key={lotIdx} className="lot-card">
                    <div className="lot-header">
                      <h4>📋 Lot {lot.lotId}: {lot.lotName}</h4>
                      <div className="lot-stats">
                        <span className="lot-stat">Items: {lot.items?.length || 0}</span>
                        <span className="lot-stat amount">Total: ${lotTotal.toFixed(2)}</span>
                      </div>
                    </div>
                    
                    {lot.items && lot.items.length > 0 ? (
                      <table className="table details-table">
                        <thead>
                          <tr>
                            <th>#</th>
                            <th>Description</th>
                            <th>Quantity</th>
                            <th>Price</th>
                            <th>Total</th>
                          </tr>
                      </thead>
                      <tbody>
                        {lot.items.map((item, itemIdx) => (
                          <tr key={itemIdx} className="item-row">
                            <td>{item.numLot}</td>
                            <td>{item.designation}</td>
                            <td>{item.quantity}</td>
                            <td>${item.price.toFixed(2)}</td>
                            <td className="amount"><strong>${item.montant.toFixed(2)}</strong></td>
                          </tr>
                        ))}
                        <tr className="lot-total-row">
                          <td colSpan="4"><strong>Lot Total:</strong></td>
                          <td><strong className="amount">${lot.items.reduce((sum, item) => sum + item.montant, 0).toFixed(2)}</strong></td>
                        </tr>
                      </tbody>
                    </table>
                  ) : (
                    <p className="empty-item">No items in this lot</p>
                  )}
                  </div>
                )
              })}

              {/* PROJECT SUMMARY */}
              <div className="project-summary">
                <h3>📊 Project Summary</h3>
                <div className="summary-grid">
                  <div className="summary-item">
                    <label>Total Lots</label>
                    <p><strong>{selectedProject.lots.length}</strong></p>
                  </div>
                  <div className="summary-item">
                    <label>Total Items</label>
                    <p><strong>{selectedProject.lots.reduce((sum, lot) => sum + (lot.items || []).length, 0)}</strong></p>
                  </div>
                  <div className="summary-item">
                    <label>Grand Total</label>
                    <p className="amount"><strong>${calculateProjectTotal(selectedProject.lots || []).toFixed(2)}</strong></p>
                  </div>
                </div>
              </div>
            </div>
          ) : (
            <div className="empty-state">
              <p className="empty">No lots in this project</p>
              <button className="btn btn-primary" onClick={() => setView('menu')}>Create Lots</button>
            </div>
          )}
        </div>
      )}

      {/* VENDOR PROJECTS LIST */}
      {view === 'vendor-projects' && (
        <div className="card">
          <h2>📦 Available Projects for Bidding</h2>
          <button className="btn btn-secondary" onClick={() => setView('landing')} style={{ marginBottom: '20px' }}>
            ← Back to Home
          </button>

          {vendorProjects.length === 0 ? (
            <div className="empty-state">
              <p className="empty">No projects available</p>
            </div>
          ) : (
            <div className="vendor-projects-grid">
              {vendorProjects.map((project, idx) => (
                <div key={idx} className="vendor-project-card">
                  <h3>{project.projectName}</h3>
                  <p><strong>Type:</strong> <span className={`badge ${project.type === 'consultation' ? 'badge-info' : 'badge-warning'}`}>{project.type === 'consultation' ? 'Consultation' : 'Purchase Order'}</span></p>
                  <p><strong>Lots Available:</strong> {project.lots?.length || 0}</p>
                  <p><strong>Created:</strong> {new Date(project.createdAt).toLocaleDateString()}</p>
                  <button className="btn btn-primary" onClick={() => handleVendorSelectProject(project)}>
                    View & Bid
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* VENDOR PROJECT DETAILS & LOT SELECTION */}
      {view === 'vendor-project-details' && selectedVendorProject && (
        <div className="card">
          <div className="details-header">
            <h2>{selectedVendorProject.projectName}</h2>
            <button className="btn btn-secondary" onClick={() => { setSelectedVendorProject(null); setView('vendor-projects'); }}>
              ← Back
            </button>
          </div>

          <div className="project-overview">
            <div className="overview-item">
              <label>Project Type</label>
              <p className={`badge ${selectedVendorProject.type === 'consultation' ? 'badge-info' : 'badge-warning'}`}>
                {selectedVendorProject.type === 'consultation' ? 'Consultation' : 'Purchase Order'}
              </p>
            </div>
            <div className="overview-item">
              <label>Total Lots</label>
              <p><strong>{selectedVendorProject.lots?.length || 0}</strong></p>
            </div>
            <div className="overview-item">
              <label>Created Date</label>
              <p>{new Date(selectedVendorProject.createdAt).toLocaleDateString()}</p>
            </div>
          </div>

          <h3 style={{ marginTop: '30px', marginBottom: '20px' }}>Available Lots for Bidding</h3>
          {selectedVendorProject.lots && selectedVendorProject.lots.length > 0 ? (
            <div className="lots-grid">
              {selectedVendorProject.lots.map((lot, idx) => {
                const isLotAllowed = allowedLots.find(allowedLot => allowedLot.lotId === lot.lotId)
                return (
                  <div key={idx} className={`lot-card vendor-lot-card ${!isLotAllowed ? 'lot-disabled' : ''}`}>
                    <h4>📋 Lot {lot.lotId}: {lot.lotName}</h4>
                    {!isLotAllowed && <span className="badge badge-danger" style={{ marginBottom: '10px' }}>❌ Not Available</span>}
                    <p><strong>Items:</strong> {lot.items?.length || 0}</p>
                    
                    <div className="items-list">
                      <strong style={{ display: 'block', marginBottom: '10px' }}>Items in this lot:</strong>
                      {lot.items && lot.items.length > 0 ? (
                        <ul style={{ paddingLeft: '20px', color: '#666', fontSize: '0.9rem' }}>
                          {lot.items.map((item, itemIdx) => (
                            <li key={itemIdx}>
                              {item.designation} (Qty: {item.quantity})
                            </li>
                          ))}
                        </ul>
                      ) : (
                        <p className="empty-item">No items in this lot</p>
                      )}
                    </div>

                    <button 
                      className="btn btn-primary" 
                      onClick={() => handleVendorSelectLot(lot)}
                      disabled={!isLotAllowed}
                    >
                      {isLotAllowed ? '✅ Submit Quote for This Lot' : '❌ Not Available for Bidding'}
                    </button>
                  </div>
                )
              })}
            </div>
          ) : (
            <div className="empty-state">
              <p className="empty">No lots in this project</p>
            </div>
          )}
        </div>
      )}

      {/* VENDOR QUOTE FORM */}
      {view === 'vendor-quote-form' && selectedVendorProject && selectedVendorLot && (
        <div className="card">
          <div className="details-header">
            <h2>Submit Quote for {selectedVendorLot.lotName}</h2>
            <button className="btn btn-secondary" onClick={() => { setSelectedVendorLot(null); setView('vendor-project-details'); }}>
              ← Back
            </button>
          </div>

          <form onSubmit={handleSubmitVendorQuote}>
            {/* VENDOR INFO */}
            <div className="section">
              <h3>Your Information</h3>
              <div className="form-group">
                <label>Company/Vendor Name</label>
                <input
                  type="text"
                  value={vendorName}
                  onChange={(e) => setVendorName(e.target.value)}
                  placeholder="Enter your company name"
                  required
                />
              </div>
              <div className="form-group">
                <label>Email Address</label>
                <input
                  type="email"
                  value={vendorEmail}
                  onChange={(e) => setVendorEmail(e.target.value)}
                  placeholder="Enter your email"
                  required
                />
              </div>
              <div className="form-group">
                <label>Phone Number (Optional)</label>
                <input
                  type="tel"
                  value={vendorPhone}
                  onChange={(e) => setVendorPhone(e.target.value)}
                  placeholder="Enter your phone number"
                />
              </div>
            </div>

            {/* QUOTE ITEMS */}
            <div className="section">
              <h3>Quote Prices for Items</h3>
              <table className="table details-table">
                <thead>
                  <tr>
                    <th>#</th>
                    <th>Description</th>
                    <th>Quantity</th>
                    <th>Your Price</th>
                    <th>Total</th>
                  </tr>
                </thead>
                <tbody>
                  {vendorQuoteItems.map((item, idx) => {
                    const total = (parseFloat(item.vendorPrice) || 0) * item.quantity
                    return (
                      <tr key={idx} className="item-row">
                        <td>{item.numLot}</td>
                        <td>{item.designation}</td>
                        <td>{item.quantity}</td>
                        <td>
                          <input
                            type="number"
                            min="0"
                            step="0.01"
                            value={item.vendorPrice}
                            onChange={(e) => handleVendorPriceChange(idx, 'vendorPrice', e.target.value)}
                            placeholder="0.00"
                            style={{ width: '100px' }}
                            required
                          />
                        </td>
                        <td className="amount"><strong>${total.toFixed(2)}</strong></td>
                      </tr>
                    )
                  })}
                  <tr className="lot-total-row">
                    <td colSpan="4"><strong>Quote Total:</strong></td>
                    <td><strong className="amount">${vendorQuoteItems.reduce((sum, item) => sum + (parseFloat(item.vendorPrice) || 0) * item.quantity, 0).toFixed(2)}</strong></td>
                  </tr>
                </tbody>
              </table>
            </div>

            {/* NOTES */}
            <div className="section">
              <h3>Additional Notes (Optional)</h3>
              <textarea
                value={vendorNotes}
                onChange={(e) => setVendorNotes(e.target.value)}
                placeholder="Add any additional notes or comments about your quote..."
                rows="4"
                style={{ width: '100%', padding: '10px', borderRadius: '5px', border: '1px solid #ddd' }}
              />
            </div>

            <div className="button-group">
              <button type="button" className="btn btn-secondary" onClick={() => { setSelectedVendorLot(null); setView('vendor-project-details'); }}>
                Cancel
              </button>
              <button type="submit" className="btn btn-success" disabled={loading}>
                {loading ? 'Submitting...' : '✅ Submit Quote'}
              </button>
            </div>
          </form>
        </div>
      )}

      {/* VENDOR DASHBOARD */}
      {view === 'vendor-dashboard' && (
        <div className="card">
          <div className="details-header">
            <h2>📊 Vendor Dashboard</h2>
            <button className="btn btn-secondary" onClick={() => setView('landing')}>
              ← Back to Home
            </button>
          </div>

          {/* TABS */}
          <div className="dashboard-tabs">
            <button 
              className="tab-button active" 
              onClick={() => setView('vendor-dashboard')}
              style={{ borderBottom: '3px solid #667eea' }}
            >
              📋 Available Projects
            </button>
            <button 
              className="tab-button"
              onClick={() => setView('vendor-quotes-history')}
            >
              📤 My Quote Requests ({vendorQuotes.length})
            </button>
          </div>

          {/* AVAILABLE PROJECTS SECTION */}
          <h3 style={{ marginTop: '30px', marginBottom: '20px' }}>Available Projects for Bidding</h3>
          {vendorProjects.length === 0 ? (
            <div className="empty-state">
              <p className="empty">No projects available at this time</p>
            </div>
          ) : (
            <div className="dashboard-grid">
              {vendorProjects.map((project, idx) => (
                <div key={idx} className="dashboard-project-card">
                  <h4>{project.projectName}</h4>
                  <div className="card-info">
                    <span className={`badge ${project.type === 'consultation' ? 'badge-info' : 'badge-warning'}`}>
                      {project.type === 'consultation' ? 'Consultation' : 'Purchase Order'}
                    </span>
                    <span className="info-item">📋 {project.lots?.length || 0} lots</span>
                    <span className="info-item">📦 {(project.lots || []).reduce((sum, lot) => sum + (lot.items?.length || 0), 0)} items</span>
                  </div>
                  <p className="date">Created: {new Date(project.createdAt).toLocaleDateString()}</p>
                  <button 
                    className="btn btn-primary" 
                    onClick={() => handleVendorSelectProject(project)}
                    style={{ width: '100%', marginTop: '10px' }}
                  >
                    View & Submit Quote
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* VENDOR QUOTES HISTORY */}
      {view === 'vendor-quotes-history' && (
        <div className="card">
          <div className="details-header">
            <h2>📤 My Quote Requests</h2>
            <button className="btn btn-secondary" onClick={() => setView('vendor-dashboard')}>
              ← Back to Dashboard
            </button>
          </div>

          {/* TABS */}
          <div className="dashboard-tabs">
            <button 
              className="tab-button"
              onClick={() => setView('vendor-dashboard')}
            >
              📋 Available Projects
            </button>
            <button 
              className="tab-button active" 
              onClick={() => setView('vendor-quotes-history')}
              style={{ borderBottom: '3px solid #667eea' }}
            >
              📤 My Quote Requests ({vendorQuotes.length})
            </button>
          </div>

          {/* QUOTES SUMMARY STATS */}
          <div className="quotes-stats">
            <div className="quote-stat">
              <label>Total Quotes</label>
              <p className="stat-number">{vendorQuotes.length}</p>
            </div>
            <div className="quote-stat pending">
              <label>Pending Review</label>
              <p className="stat-number">{vendorQuotes.filter(q => q.status === 'pending').length}</p>
            </div>
            <div className="quote-stat accepted">
              <label>Accepted</label>
              <p className="stat-number">{vendorQuotes.filter(q => q.status === 'accepted').length}</p>
            </div>
            <div className="quote-stat rejected">
              <label>Rejected</label>
              <p className="stat-number">{vendorQuotes.filter(q => q.status === 'rejected').length}</p>
            </div>
          </div>

          {/* QUOTES TABLE */}
          {vendorQuotes.length === 0 ? (
            <div className="empty-state" style={{ marginTop: '30px' }}>
              <p className="empty">No quote requests submitted yet</p>
              <button 
                className="btn btn-primary" 
                onClick={() => setView('vendor-dashboard')}
                style={{ marginTop: '15px' }}
              >
                Browse Projects & Submit Quotes
              </button>
            </div>
          ) : (
            <table className="table details-table" style={{ marginTop: '30px' }}>
              <thead>
                <tr>
                  <th>Project</th>
                  <th>Lot</th>
                  <th>Vendor Name</th>
                  <th>Total Price</th>
                  <th>Status</th>
                  <th>Submitted</th>
                  <th>Action</th>
                </tr>
              </thead>
              <tbody>
                {vendorQuotes.map((quote, idx) => (
                  <tr key={idx} className={`quote-row status-${quote.status}`}>
                    <td><strong>{quote.projectId?.projectName || 'Project'}</strong></td>
                    <td>{quote.lotName}</td>
                    <td>{quote.vendorName}</td>
                    <td className="amount"><strong>${quote.totalPrice?.toFixed(2) || '0.00'}</strong></td>
                    <td>
                      <span className={`status-badge status-${quote.status}`}>
                        {quote.status === 'pending' && '⏳ Pending'}
                        {quote.status === 'accepted' && '✅ Accepted'}
                        {quote.status === 'rejected' && '❌ Rejected'}
                      </span>
                    </td>
                    <td>{new Date(quote.submittedAt).toLocaleDateString()}</td>
                    <td>
                      <button className="btn-view" onClick={() => {
                        setSelectedVendorProject({ _id: quote.projectId._id })
                        setSelectedVendorLot({ lotId: quote.lotId, lotName: quote.lotName })
                        setView('vendor-quote-details')
                      }}>
                        View
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      )}

      {/* VENDOR QUOTE DETAILS */}
      {view === 'vendor-quote-details' && vendorQuotes.length > 0 && (
        <div className="card">
          <div className="details-header">
            <h2>Quote Details</h2>
            <button className="btn btn-secondary" onClick={() => setView('vendor-quotes-history')}>
              ← Back to Quotes
            </button>
          </div>

          {vendorQuotes
            .filter(q => q.lotId === selectedVendorLot.lotId)
            .map((quote, idx) => (
              <div key={idx} className="quote-detail-card">
                <div className="quote-header">
                  <h3>{quote.projectId?.projectName}</h3>
                  <span className={`status-badge status-${quote.status}`}>
                    {quote.status === 'pending' && '⏳ Pending Review'}
                    {quote.status === 'accepted' && '✅ Accepted'}
                    {quote.status === 'rejected' && '❌ Rejected'}
                  </span>
                </div>

                <div className="project-overview">
                  <div className="overview-item">
                    <label>Lot Name</label>
                    <p>{quote.lotName}</p>
                  </div>
                  <div className="overview-item">
                    <label>Your Company</label>
                    <p>{quote.vendorName}</p>
                  </div>
                  <div className="overview-item">
                    <label>Email</label>
                    <p>{quote.vendorEmail}</p>
                  </div>
                  <div className="overview-item">
                    <label>Phone</label>
                    <p>{quote.vendorPhone || 'N/A'}</p>
                  </div>
                </div>

                <h4 style={{ marginTop: '25px', marginBottom: '15px' }}>📋 Quoted Items</h4>
                <table className="table details-table">
                  <thead>
                    <tr>
                      <th>#</th>
                      <th>Description</th>
                      <th>Quantity</th>
                      <th>Your Price</th>
                      <th>Total</th>
                    </tr>
                  </thead>
                  <tbody>
                    {quote.items?.map((item, itemIdx) => (
                      <tr key={itemIdx} className="item-row">
                        <td>{item.numLot}</td>
                        <td>{item.designation}</td>
                        <td>{item.quantity}</td>
                        <td>${item.vendorPrice?.toFixed(2) || '0.00'}</td>
                        <td className="amount"><strong>${item.vendorMontant?.toFixed(2) || '0.00'}</strong></td>
                      </tr>
                    ))}
                    <tr className="lot-total-row">
                      <td colSpan="4"><strong>Quote Total:</strong></td>
                      <td><strong className="amount">${quote.totalPrice?.toFixed(2) || '0.00'}</strong></td>
                    </tr>
                  </tbody>
                </table>

                {quote.notes && (
                  <div style={{ marginTop: '20px', padding: '15px', backgroundColor: '#f9f9f9', borderRadius: '8px' }}>
                    <strong>📝 Your Notes:</strong>
                    <p style={{ marginTop: '10px', color: '#666' }}>{quote.notes}</p>
                  </div>
                )}

                <div style={{ marginTop: '20px', padding: '15px', backgroundColor: '#f0f7ff', borderRadius: '8px', borderLeft: '4px solid #667eea' }}>
                  <strong>📊 Quote Status:</strong>
                  <p style={{ marginTop: '10px', color: '#333' }}>
                    {quote.status === 'pending' && '⏳ Your quote is under review. The admin will review your proposal and notify you of the decision.'}
                    {quote.status === 'accepted' && '✅ Congratulations! Your quote has been accepted. Please wait for further instructions.'}
                    {quote.status === 'rejected' && '❌ Unfortunately, your quote was not selected. You can submit a new quote for other projects.'}
                  </p>
                </div>
              </div>
            ))}

          <div className="button-group" style={{ marginTop: '20px' }}>
            <button className="btn btn-secondary" onClick={() => setView('vendor-quotes-history')}>
              Back to My Quotes
            </button>
            <button className="btn btn-primary" onClick={() => setView('vendor-dashboard')}>
              Submit Another Quote
            </button>
          </div>
        </div>
      )}

      {/* ADMIN VENDOR QUOTES VIEW */}
      {view === 'admin-vendor-quotes' && (
        <div className="card">
          <div className="details-header">
            <h2>🏢 Vendor Quote Requests</h2>
            <button className="btn btn-secondary" onClick={() => setView('menu')}>← Back to Menu</button>
          </div>

          {loading ? (
            <div className="loading">Loading vendor quotes...</div>
          ) : allVendorQuotes.length === 0 ? (
            <div className="empty-state">
              <p className="empty">No vendor quotes yet</p>
            </div>
          ) : (
            <div className="vendor-quotes-container">
              <table className="table vendor-quotes-table">
                <thead>
                  <tr>
                    <th>Company Name</th>
                    <th>Email</th>
                    <th>Project</th>
                    <th>Lot</th>
                    <th>Items</th>
                    <th>Total Price</th>
                    <th>Status</th>
                    <th>Submitted</th>
                    <th>Action</th>
                  </tr>
                </thead>
                <tbody>
                  {allVendorQuotes.map((quote, idx) => {
                    const statusClass = quote.status === 'pending' ? 'badge-warning' : quote.status === 'accepted' ? 'badge-success' : 'badge-danger'
                    const submittedDate = new Date(quote.submittedAt).toLocaleDateString('en-US', {
                      year: 'numeric',
                      month: 'short',
                      day: 'numeric'
                    })
                    return (
                      <tr key={idx} className="quote-row">
                        <td><strong>{quote.vendorName}</strong></td>
                        <td>{quote.vendorEmail}</td>
                        <td>{quote.projectId?.projectName || 'N/A'}</td>
                        <td>Lot {quote.lotId}</td>
                        <td>{quote.items?.length || 0}</td>
                        <td className="amount"><strong>${quote.totalPrice?.toFixed(2) || '0.00'}</strong></td>
                        <td><span className={`badge ${statusClass}`}>{quote.status}</span></td>
                        <td>{submittedDate}</td>
                        <td>
                          <button className="btn-view" onClick={() => handleViewQuoteDetail(quote)}>👁️ View</button>
                        </td>
                      </tr>
                    )
                  })}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}

      {/* ADMIN QUOTE DETAIL VIEW */}
      {view === 'admin-quote-detail' && selectedQuoteDetail && (
        <div className="card details-card">
          <div className="details-header">
            <h2>📋 Quote Details</h2>
            <button className="btn btn-secondary" onClick={() => setView('admin-vendor-quotes')}>← Back to Quotes</button>
          </div>

          <div className="project-overview">
            <div className="overview-item">
              <label>Vendor Company</label>
              <p><strong>{selectedQuoteDetail.vendorName}</strong></p>
            </div>
            <div className="overview-item">
              <label>Email</label>
              <p>{selectedQuoteDetail.vendorEmail}</p>
            </div>
            <div className="overview-item">
              <label>Phone</label>
              <p>{selectedQuoteDetail.vendorPhone || 'N/A'}</p>
            </div>
            <div className="overview-item">
              <label>Project</label>
              <p>{selectedQuoteDetail.projectId?.projectName || 'N/A'}</p>
            </div>
            <div className="overview-item">
              <label>Lot ID</label>
              <p>Lot {selectedQuoteDetail.lotId}</p>
            </div>
            <div className="overview-item">
              <label>Submitted Date</label>
              <p>{new Date(selectedQuoteDetail.submittedAt).toLocaleDateString()}</p>
            </div>
          </div>

          <h4 style={{ marginTop: '25px', marginBottom: '15px' }}>📋 Quoted Items</h4>
          <table className="table details-table">
            <thead>
              <tr>
                <th>#</th>
                <th>Description</th>
                <th>Quantity</th>
                <th>Vendor Price</th>
                <th>Total</th>
              </tr>
            </thead>
            <tbody>
              {selectedQuoteDetail.items?.map((item, itemIdx) => (
                <tr key={itemIdx} className="item-row">
                  <td>{item.numLot}</td>
                  <td>{item.designation}</td>
                  <td>{item.quantity}</td>
                  <td>${item.vendorPrice?.toFixed(2) || '0.00'}</td>
                  <td className="amount"><strong>${(item.quantity * item.vendorPrice)?.toFixed(2) || '0.00'}</strong></td>
                </tr>
              ))}
              <tr className="lot-total-row">
                <td colSpan="4"><strong>Quote Total:</strong></td>
                <td><strong className="amount">${selectedQuoteDetail.totalPrice?.toFixed(2) || '0.00'}</strong></td>
              </tr>
            </tbody>
          </table>

          {selectedQuoteDetail.notes && (
            <div style={{ marginTop: '20px', padding: '15px', backgroundColor: '#f9f9f9', borderRadius: '8px' }}>
              <strong>📝 Vendor Notes:</strong>
              <p style={{ marginTop: '10px', color: '#666' }}>{selectedQuoteDetail.notes}</p>
            </div>
          )}

          <div style={{ marginTop: '20px', padding: '15px', backgroundColor: '#f0f7ff', borderRadius: '8px', borderLeft: '4px solid #667eea' }}>
            <strong>📊 Quote Status:</strong>
            <p style={{ marginTop: '10px', marginBottom: '15px', color: '#333' }}>
              {selectedQuoteDetail.status === 'pending' && '⏳ Pending - Review the quote and make a decision'}
              {selectedQuoteDetail.status === 'accepted' && '✅ Accepted - This quote has been selected'}
              {selectedQuoteDetail.status === 'rejected' && '❌ Rejected - This quote was not selected'}
            </p>
            
            <div className="button-group" style={{ marginTop: '15px' }}>
              <button 
                className="btn btn-success" 
                onClick={() => handleUpdateQuoteStatus(selectedQuoteDetail._id, 'accepted')}
                disabled={selectedQuoteDetail.status === 'accepted'}
              >
                ✅ Accept Quote
              </button>
              <button 
                className="btn btn-danger" 
                onClick={() => handleUpdateQuoteStatus(selectedQuoteDetail._id, 'rejected')}
                disabled={selectedQuoteDetail.status === 'rejected'}
              >
                ❌ Reject Quote
              </button>
            </div>
          </div>

          <div className="button-group" style={{ marginTop: '20px' }}>
            <button className="btn btn-secondary" onClick={() => setView('admin-vendor-quotes')}>
              ← Back to Quotes
            </button>
          </div>
        </div>
      )}    </div>
  )  
} 