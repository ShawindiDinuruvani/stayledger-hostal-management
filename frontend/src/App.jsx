import { useEffect, useState } from 'react'
import {
  LayoutGrid,
  Users,
  Building2,
  ArrowLeftRight,
  Receipt,
  CreditCard,
  Wallet,
  UtensilsCrossed,
  BarChart3,
  ShieldCheck,
  UserCog,
  UserRound,
  Leaf,
  Search,
  Plus,
  Download,
  Eye,
  Pencil,
  Power,
  X,
  Mail,
  Phone,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  CalendarDays,
  Layers,
} from 'lucide-react'

import './App.css'

const API_URL = '/api/residents'

const MONTH_NAMES = [
  'January',
  'February',
  'March',
  'April',
  'May',
  'June',
  'July',
  'August',
  'September',
  'October',
  'November',
  'December',
]

const WEEK_DAYS = ['Su', 'Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa']

function formatDateISO(year, monthIndex, day) {
  const mm = String(monthIndex + 1).padStart(2, '0')
  const dd = String(day).padStart(2, '0')
  return `${year}-${mm}-${dd}`
}

function App() {
  const [residents, setResidents] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  const [search, setSearch] = useState('')
  const [statusFilter, setStatusFilter] = useState('ALL')

  // CALENDAR POPUP STATE
  const [showCalendar, setShowCalendar] = useState(false)
  const [calendarYear, setCalendarYear] = useState(2026)
  const [calendarMonth, setCalendarMonth] = useState(10) // November 2026 (0-indexed: 10 = Nov)
  const [selectedDate, setSelectedDate] = useState('') // '' = All dates, 'YYYY-MM-DD' = exact date

  const [showModal, setShowModal] = useState(false)
  const [modalType, setModalType] = useState('add')
  const [selectedResident, setSelectedResident] = useState(null)

  const [form, setForm] = useState({
    code: '',
    name: '',
    email: '',
    phone: '',
    status: 'ACTIVE',
  })

  // FETCH RESIDENTS
  const fetchResidents = async () => {
    try {
      setLoading(true)

      const response = await fetch(API_URL, {
        headers: {
          Accept: 'application/json',
        },
      })

      const result = await response.json()

      if (!response.ok || !result.success) {
        throw new Error(result.message || 'Failed to load residents')
      }

      const formattedResidents = result.data.map((resident) => ({
        id: Number(resident.id),
        code: resident.code,
        name: resident.name,
        email: resident.email,
        phone: resident.phone || '',
        status: resident.status,
        joined: resident.joined
          ? resident.joined.split(' ')[0]
          : '',
        room: resident.room || 'Not Assigned',
        floor: resident.floor || 'Not Assigned',
      }))

      setResidents(formattedResidents)
      setError('')
    } catch (err) {
      console.error('Load error:', err)
      setError('Unable to load residents from the database.')
    } finally {
      setLoading(false)
    }
  }

useEffect(() => {
  fetchResidents();
}, []);

  // STATISTICS
  const activeCount = residents.filter(
    (resident) => resident.status === 'ACTIVE'
  ).length

  const inactiveCount = residents.filter(
    (resident) => resident.status === 'INACTIVE'
  ).length

  // SEARCH, STATUS AND DATE FILTER
  const filteredResidents = residents.filter((resident) => {
    const searchText = search.toLowerCase()

    const searchMatch =
      resident.name.toLowerCase().includes(searchText) ||
      resident.code.toLowerCase().includes(searchText) ||
      resident.email.toLowerCase().includes(searchText)

    const statusMatch =
      statusFilter === 'ALL' ||
      resident.status === statusFilter

    const dateMatch =
      !selectedDate || resident.joined === selectedDate

    return searchMatch && statusMatch && dateMatch
  })

  // CALENDAR GRID HELPERS
  const firstDayOfMonth = new Date(calendarYear, calendarMonth, 1).getDay()
  const daysInMonth = new Date(calendarYear, calendarMonth + 1, 0).getDate()

  const calendarCells = []
  for (let i = 0; i < firstDayOfMonth; i++) {
    calendarCells.push(null)
  }
  for (let day = 1; day <= daysInMonth; day++) {
    calendarCells.push(day)
  }

  const handlePrevMonth = () => {
    if (calendarMonth === 0) {
      setCalendarMonth(11)
      setCalendarYear((y) => y - 1)
    } else {
      setCalendarMonth((m) => m - 1)
    }
  }

  const handleNextMonth = () => {
    if (calendarMonth === 11) {
      setCalendarMonth(0)
      setCalendarYear((y) => y + 1)
    } else {
      setCalendarMonth((m) => m + 1)
    }
  }

  const handleSelectDay = (day) => {
    const iso = formatDateISO(calendarYear, calendarMonth, day)
    setSelectedDate(iso)
    setShowCalendar(false)
  }

  const calendarDisplayLabel = selectedDate
    ? selectedDate
    : `${MONTH_NAMES[calendarMonth]} ${calendarYear}`

  // RESET FORM
  const resetForm = () => {
    setForm({
      code: '',
      name: '',
      email: '',
      phone: '',
      status: 'ACTIVE',
    })
  }

  // OPEN ADD MODAL
  const openAddModal = () => {
    setModalType('add')
    setSelectedResident(null)
    resetForm()
    setShowModal(true)
  }

  // OPEN EDIT MODAL
  const openEditModal = (resident) => {
    setModalType('edit')
    setSelectedResident(resident)

    setForm({
      code: resident.code,
      name: resident.name,
      email: resident.email,
      phone: resident.phone,
      status: resident.status,
    })

    setShowModal(true)
  }

  // OPEN VIEW MODAL
  const openViewModal = (resident) => {
    setModalType('view')
    setSelectedResident(resident)
    setShowModal(true)
  }

  // CLOSE MODAL
  const closeModal = () => {
    setShowModal(false)
    setSelectedResident(null)
    resetForm()
  }

  // HANDLE FORM CHANGES
  const handleChange = (e) => {
    const { name, value } = e.target

    setForm((previous) => ({
      ...previous,
      [name]: value,
    }))
  }

  // ADD OR EDIT RESIDENT
  const handleSubmit = async (e) => {
    e.preventDefault()

    try {
      const residentData = {
        resident_code: form.code.trim(),
        full_name: form.name.trim(),
        email: form.email.trim(),
        phone: form.phone.trim(),
      }

      let response

      if (modalType === 'add') {
        response = await fetch(API_URL, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Accept: 'application/json',
          },
          body: JSON.stringify(residentData),
        })
      } else {
        response = await fetch(
          `${API_URL}/${selectedResident.id}`,
          {
            method: 'PUT',
            headers: {
              'Content-Type': 'application/json',
              Accept: 'application/json',
            },
            body: JSON.stringify(residentData),
          }
        )
      }

      const result = await response.json()

      if (!response.ok || !result.success) {
        const validationMessage = result.errors
          ? Object.values(result.errors).flat().join('\n')
          : result.message

        throw new Error(
          validationMessage || 'Unable to save resident'
        )
      }

      // UPDATE STATUS SEPARATELY
      if (
        modalType === 'edit' &&
        form.status !== selectedResident.status
      ) {
        const statusResponse = await fetch(
          `${API_URL}/${selectedResident.id}/status`,
          {
            method: 'PATCH',
            headers: {
              'Content-Type': 'application/json',
              Accept: 'application/json',
            },
            body: JSON.stringify({
              status: form.status,
            }),
          }
        )

        const statusResult = await statusResponse.json()

        if (!statusResponse.ok || !statusResult.success) {
          throw new Error(
            statusResult.message || 'Unable to update status'
          )
        }
      }

      await fetchResidents()
      closeModal()

      alert(
        modalType === 'add'
          ? 'Resident registered successfully!'
          : 'Resident updated successfully!'
      )
    } catch (err) {
      console.error('Save error:', err)
      alert(err.message || 'Something went wrong.')
    }
  }

  // ACTIVATE OR DEACTIVATE RESIDENT
  const toggleStatus = async (id) => {
    const resident = residents.find(
      (item) => item.id === id
    )

    if (!resident) return

    const newStatus =
      resident.status === 'ACTIVE' ? 'INACTIVE' : 'ACTIVE'

    const confirmed = window.confirm(
      `Are you sure you want to change this resident's status to ${newStatus}?`
    )

    if (!confirmed) return

    try {
      const response = await fetch(
        `${API_URL}/${id}/status`,
        {
          method: 'PATCH',
          headers: {
            'Content-Type': 'application/json',
            Accept: 'application/json',
          },
          body: JSON.stringify({
            status: newStatus,
          }),
        }
      )

      const result = await response.json()

      if (!response.ok || !result.success) {
        throw new Error(
          result.message || 'Unable to change status'
        )
      }

      await fetchResidents()
    } catch (err) {
      console.error('Status error:', err)
      alert(err.message || 'Unable to update status.')
    }
  }

  // EXPORT RESIDENTS AS CSV
  const exportResidents = () => {
    if (filteredResidents.length === 0) {
      alert('No resident records available to export.')
      return
    }

    const headers = [
      'Resident ID',
      'Resident Code',
      'Full Name',
      'Email',
      'Phone',
      'Status',
      'Room',
      'Floor',
      'Joined Date',
    ]

    const rows = filteredResidents.map((resident) => [
      resident.id,
      resident.code,
      resident.name,
      resident.email,
      resident.phone,
      resident.status,
      resident.room,
      resident.floor,
      resident.joined,
    ])

    const csv = [
      headers,
      ...rows,
    ]
      .map((row) =>
        row
          .map((value) =>
            `"${String(value ?? '').replace(/"/g, '""')}"`
          )
          .join(',')
      )
      .join('\n')

    const blob = new Blob(
      ['\uFEFF' + csv],
      { type: 'text/csv;charset=utf-8;' }
    )

    const url = URL.createObjectURL(blob)
    const link = document.createElement('a')

    link.href = url
    link.download = 'resident-records.csv'
    link.click()

    URL.revokeObjectURL(url)
  }

  return (
    <div className="app-container">

      {/* SIDEBAR */}
      <aside className="sidebar">

        {/* BRAND */}
        <div className="brand">
          <div className="brand-icon">
            <Leaf size={21} strokeWidth={1.65} />
          </div>

          <div>
            <h2>StayLedger</h2>
          </div>
        </div>

        <div className="workspace-card">
          <div className="workspace-card-icon">
            <span className="workspace-letter">E</span>
          </div>

          <div className="workspace-card-info">
            <strong>Emerald Girls Hostel</strong>
            <span>Your hostel workspace</span>
          </div>

          <ChevronDown size={15} strokeWidth={1.6} />
        </div>

        {/* MAIN NAVIGATION */}
        <p className="sidebar-label">WORKSPACE</p>

        <nav className="sidebar-nav">

          <div className="nav-item">
            <LayoutGrid size={16} strokeWidth={1.6} />
            <span>Dashboard</span>
          </div>

          <div className="nav-item active">
            <Users size={16} strokeWidth={1.6} />
            <span>Residents</span>
            <span className="nav-badge">{residents.length}</span>
          </div>

          <div className="nav-item">
            <Building2 size={16} strokeWidth={1.6} />
            <span>Rooms & Floors</span>
          </div>

          <div className="nav-item">
            <ArrowLeftRight size={16} strokeWidth={1.6} />
            <span>Allocations</span>
          </div>

          <div className="nav-item">
            <Receipt size={16} strokeWidth={1.6} />
            <span>Monthly Fees</span>
          </div>

          <div className="nav-item">
            <CreditCard size={16} strokeWidth={1.6} />
            <span>Payments</span>
          </div>

          <div className="nav-item">
            <Wallet size={16} strokeWidth={1.6} />
            <span>Expenses</span>
          </div>

          <div className="nav-item">
            <UtensilsCrossed size={16} strokeWidth={1.6} />
            <span>Shared Kitchens</span>
          </div>

          <div className="nav-item">
            <BarChart3 size={16} strokeWidth={1.6} />
            <span>Reports</span>
          </div>

        </nav>

        {/* ADMINISTRATION */}
        <div className="sidebar-bottom">

          <p className="sidebar-label">ADMINISTRATION</p>

          <div className="nav-item">
            <ShieldCheck size={16} strokeWidth={1.6} />
            <span>Audit History</span>
          </div>

          <div className="nav-item">
            <UserCog size={16} strokeWidth={1.6} />
            <span>Users & Access</span>
          </div>

          <div className="nav-item">
            <UserRound size={16} strokeWidth={1.6} />
            <span>My Account</span>
          </div>

          {/* ADMIN PROFILE */}
          <div className="profile-card">
            <div className="profile-avatar">
              <UserRound size={17} strokeWidth={1.6} />
            </div>

            <div>
              <strong>Administrator</strong>
              <span>System Admin</span>
            </div>

            <ChevronDown size={15} strokeWidth={1.65} />
          </div>

        </div>

      </aside>

      {/* MAIN WORKSPACE */}
      <main className="workspace">

        {/* TOPBAR */}
        <header className="topbar">

          <div className="breadcrumb">
            <span>Workspace</span>
            <span className="breadcrumb-separator">/</span>
            <strong>Residents</strong>
          </div>

          <div className="topbar-right">
            <span className="admin-label">Administrator</span>

            <div className="top-avatar">
              <UserRound size={18} strokeWidth={1.6} />
            </div>
          </div>

        </header>

        <div className="page-content">

          {/* HERO BANNER */}
          <section className="hero-banner">

            <div>

              <h1>Manage Your Residents</h1>

              <p>
                Manage resident registrations, profiles and
                accommodation records in one place.
              </p>
            </div>

            <div className="hero-icon">
              <Users size={75} strokeWidth={1.45} />
            </div>

          </section>

          {/* PAGE HEADING */}
          <section className="page-heading">

            <div>
              <h2>Resident Overview</h2>
              <p>
                View and manage all registered hostel residents.
              </p>
            </div>

            <div className="heading-actions">

              <div className="calendar-wrapper">
                <button
                  type="button"
                  className="date-picker-btn"
                  onClick={() => setShowCalendar((prev) => !prev)}
                >
                  <CalendarDays size={15} strokeWidth={1.65} />
                  <span>{calendarDisplayLabel}</span>
                  <ChevronDown size={15} strokeWidth={1.65} />
                </button>

                {showCalendar && (
                  <div className="calendar-popover">
                    <div className="calendar-top">
                      <button
                        type="button"
                        className="cal-nav-btn"
                        onClick={handlePrevMonth}
                        aria-label="Previous Month"
                      >
                        <ChevronLeft size={15} />
                      </button>

                      <strong className="cal-title">
                        {MONTH_NAMES[calendarMonth]} {calendarYear}
                      </strong>

                      <button
                        type="button"
                        className="cal-nav-btn"
                        onClick={handleNextMonth}
                        aria-label="Next Month"
                      >
                        <ChevronRight size={15} />
                      </button>
                    </div>

                    <div className="calendar-weekdays">
                      {WEEK_DAYS.map((d) => (
                        <span key={d}>{d}</span>
                      ))}
                    </div>

                    <div className="calendar-days">
                      {calendarCells.map((day, idx) => {
                        if (!day) {
                          return <span key={`empty-${idx}`} className="cal-empty" />
                        }
                        const iso = formatDateISO(calendarYear, calendarMonth, day)
                        const isSelected = selectedDate === iso
                        return (
                          <button
                            key={iso}
                            type="button"
                            className={`cal-day-btn ${isSelected ? 'selected' : ''}`}
                            onClick={() => handleSelectDay(day)}
                          >
                            {day}
                          </button>
                        )
                      })}
                    </div>

                    {selectedDate && (
                      <div className="calendar-footer">
                        <button
                          type="button"
                          className="cal-clear-btn"
                          onClick={() => {
                            setSelectedDate('')
                            setShowCalendar(false)
                          }}
                        >
                          Clear Date ({selectedDate})
                        </button>
                      </div>
                    )}
                  </div>
                )}
              </div>

              <button
                className="primary-btn"
                onClick={openAddModal}
              >
                <Plus size={17} strokeWidth={1.9} />
                Add Resident
              </button>

            </div>

          </section>

          {/* STATISTICS */}
          <section className="stats-grid">

            <div className="stat-card">

              <div className="stat-icon green">
                <Users size={23} strokeWidth={1.6} />
              </div>

              <div>
                <span>Total Residents</span>
                <h3>{residents.length}</h3>
                <small>Registered residents</small>
              </div>

            </div>

            <div className="stat-card">

              <div className="stat-icon blue">
                <UserRound size={23} strokeWidth={1.6} />
              </div>

              <div>
                <span>Active Residents</span>
                <h3>{activeCount}</h3>
                <small>Currently active</small>
              </div>

            </div>

            <div className="stat-card">

              <div className="stat-icon orange">
                <Power size={23} strokeWidth={1.6} />
              </div>

              <div>
                <span>Inactive Residents</span>
                <h3>{inactiveCount}</h3>
                <small>Inactive records</small>
              </div>

            </div>

          </section>

          {/* RESIDENT TABLE */}
          <section className="table-section">

            <div className="table-heading">

              <div>
                <h2>Resident Records</h2>
                <p>
                  Complete list of registered residents.
                </p>
              </div>

              <span className="record-count">
                {filteredResidents.length} Records
              </span>

            </div>

            {/* SEARCH AND FILTER */}
            <div className="table-controls">

              <div className="search-box">
                <Search size={17} strokeWidth={1.65} />

                <input
                  type="text"
                  placeholder="Search by name, code or email..."
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                />
              </div>

              <div className="filter-box">
                <ChevronDown size={16} strokeWidth={1.65} />

                <select
                  value={statusFilter}
                  onChange={(e) =>
                    setStatusFilter(e.target.value)
                  }
                >
                  <option value="ALL">All Status</option>
                  <option value="ACTIVE">Active</option>
                  <option value="INACTIVE">Inactive</option>
                </select>
              </div>

            </div>

            {/* TABLE */}
            <div className="table-wrapper">

              <table>

                <thead>
                  <tr>
                    <th>RESIDENT</th>
                    <th>RESIDENT CODE</th>
                    <th>CONTACT DETAILS</th>
                    <th>ROOM</th>
                    <th>FLOOR</th>
                    <th>STATUS</th>
                    <th>JOINED DATE</th>
                    <th>ACTIONS</th>
                  </tr>
                </thead>

                <tbody>

                  {loading ? (

                    <tr>
                      <td colSpan="8" className="empty-message">
                        Loading resident records...
                      </td>
                    </tr>

                  ) : error ? (

                    <tr>
                      <td colSpan="8" className="empty-message">
                        {error}
                        <br />

                        <button
                          className="secondary-btn"
                          onClick={fetchResidents}
                          style={{ marginTop: '12px' }}
                        >
                          Retry
                        </button>
                      </td>
                    </tr>

                  ) : filteredResidents.length === 0 ? (

                    <tr>
                      <td colSpan="8" className="empty-message">
                        No resident records found.
                      </td>
                    </tr>

                  ) : (

                    filteredResidents.map((resident) => (

                      <tr key={resident.id}>

                        <td>
                          <div className="resident-info">

                            <div className="resident-avatar">
                              {resident.name
                                .charAt(0)
                                .toUpperCase()}
                            </div>

                            <strong>{resident.name}</strong>

                          </div>
                        </td>

                        <td>
                          <span className="resident-code">
                            {resident.code}
                          </span>
                        </td>

                        <td>
                          <div className="contact-info">

                            <span>
                              <Mail size={13} strokeWidth={1.65} />
                              {resident.email}
                            </span>

                            <span>
                              <Phone size={13} strokeWidth={1.65} />
                              {resident.phone || 'Not Provided'}
                            </span>

                          </div>
                        </td>

                        <td>{resident.room}</td>

                        <td>{resident.floor}</td>

                        <td>

                          <span
                            className={`status-badge ${
                              resident.status === 'ACTIVE'
                                ? 'status-active'
                                : 'status-inactive'
                            }`}
                          >
                            {resident.status}
                          </span>

                        </td>

                        <td>
                          <span className="contact-info">
                            <span>
                              <CalendarDays size={13} strokeWidth={1.65} />
                              {resident.joined || '-'}
                            </span>
                          </span>
                        </td>

                        <td>

                          <div className="action-buttons">

                            <button
                              title="View Resident"
                              onClick={() =>
                                openViewModal(resident)
                              }
                            >
                              <Eye size={15} strokeWidth={1.65} />
                            </button>

                            <button
                              title="Edit Resident"
                              onClick={() =>
                                openEditModal(resident)
                              }
                            >
                              <Pencil size={15} strokeWidth={1.65} />
                            </button>

                            <button
                              title={
                                resident.status === 'ACTIVE'
                                  ? 'Deactivate Resident'
                                  : 'Activate Resident'
                              }
                              onClick={() =>
                                toggleStatus(resident.id)
                              }
                            >
                              <Power size={15} strokeWidth={1.65} />
                            </button>

                          </div>

                        </td>

                      </tr>

                    ))

                  )}

                </tbody>

              </table>

            </div>

            {/* EXPORT CSV BUTTON (BOTTOM RIGHT OF TABLE) */}
            <div className="table-footer-actions">
              <button
                type="button"
                className="export-csv-btn"
                onClick={exportResidents}
              >
                <Download size={15} strokeWidth={1.65} />
                Export CSV
              </button>
            </div>

          </section>

          {/* FOOTER */}
          <footer className="page-footer">

            <div>
              © 2026 StayLedger Hostel Management System
            </div>

            <span>Resident Management Module</span>

          </footer>

        </div>

      </main>

      {/* ADD / EDIT / VIEW MODAL */}
      {showModal && (

        <div
          className="modal-overlay"
          onClick={(e) => {
            if (e.target === e.currentTarget) {
              closeModal()
            }
          }}
        >

          <div className="resident-modal">

            <div className="modal-header">

              <div>

                <h2>
                  {modalType === 'add'
                    ? 'Register New Resident'
                    : modalType === 'edit'
                      ? 'Edit Resident Details'
                      : 'Resident Profile'}
                </h2>

                <p>
                  {modalType === 'view'
                    ? 'Resident information and accommodation details.'
                    : 'Enter the resident information below.'}
                </p>

              </div>

              <button
                className="close-btn"
                onClick={closeModal}
              >
                <X size={18} strokeWidth={1.65} />
              </button>

            </div>

            {modalType === 'view' && selectedResident ? (

              <div className="view-profile">

                <div className="large-avatar">
                  {selectedResident.name
                    .charAt(0)
                    .toUpperCase()}
                </div>

                <h3>{selectedResident.name}</h3>

                <span
                  className={`status-badge ${
                    selectedResident.status === 'ACTIVE'
                      ? 'status-active'
                      : 'status-inactive'
                  }`}
                >
                  {selectedResident.status}
                </span>

                <div className="profile-details">

                  <p>
                    <UserRound size={16} strokeWidth={1.65} />
                    <strong>Resident Code:</strong>
                    {selectedResident.code}
                  </p>

                  <p>
                    <Mail size={16} strokeWidth={1.65} />
                    <strong>Email:</strong>
                    {selectedResident.email}
                  </p>

                  <p>
                    <Phone size={16} strokeWidth={1.65} />
                    <strong>Phone:</strong>
                    {selectedResident.phone || 'Not Provided'}
                  </p>

                  <p>
                    <Building2 size={16} strokeWidth={1.65} />
                    <strong>Room:</strong>
                    {selectedResident.room}
                  </p>

                  <p>
                    <Layers size={16} strokeWidth={1.65} />
                    <strong>Floor:</strong>
                    {selectedResident.floor}
                  </p>

                  <p>
                    <CalendarDays size={16} strokeWidth={1.65} />
                    <strong>Joined:</strong>
                    {selectedResident.joined || '-'}
                  </p>

                </div>

                <button
                  className="primary-btn full-btn"
                  onClick={closeModal}
                >
                  Close
                </button>

              </div>

            ) : (

              <form onSubmit={handleSubmit}>

                <div className="form-group">
                  <label>Resident Code *</label>

                  <input
                    type="text"
                    name="code"
                    placeholder="e.g. RES001"
                    value={form.code}
                    onChange={handleChange}
                    required
                    maxLength="20"
                  />
                </div>

                <div className="form-group">
                  <label>Full Name *</label>

                  <input
                    type="text"
                    name="name"
                    placeholder="Enter full name"
                    value={form.name}
                    onChange={handleChange}
                    required
                    maxLength="100"
                  />
                </div>

                <div className="form-group">
                  <label>Email Address *</label>

                  <input
                    type="email"
                    name="email"
                    placeholder="example@email.com"
                    value={form.email}
                    onChange={handleChange}
                    required
                    maxLength="100"
                  />
                </div>

                <div className="form-group">
                  <label>Phone Number</label>

                  <input
                    type="tel"
                    name="phone"
                    placeholder="Enter phone number"
                    value={form.phone}
                    onChange={handleChange}
                    maxLength="20"
                  />
                </div>

                {modalType === 'edit' && (

                  <div className="form-group">
                    <label>Resident Status</label>

                    <select
                      name="status"
                      value={form.status}
                      onChange={handleChange}
                    >
                      <option value="ACTIVE">Active</option>
                      <option value="INACTIVE">Inactive</option>
                    </select>
                  </div>

                )}

                <div className="modal-actions">

                  <button
                    type="button"
                    className="cancel-btn"
                    onClick={closeModal}
                  >
                    Cancel
                  </button>

                  <button
                    type="submit"
                    className="primary-btn"
                  >
                    {modalType === 'add'
                      ? 'Register Resident'
                      : 'Save Changes'}
                  </button>

                </div>

              </form>

            )}

          </div>

        </div>

      )}

    </div>
  )
}

export default App