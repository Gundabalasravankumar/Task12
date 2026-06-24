import { useEffect, useMemo, useState } from 'react'
import { useNavigate, useSearchParams } from 'react-router-dom'
import './App.css'

const pageSize = 5
const apiUrl = 'https://jsonplaceholder.typicode.com/users'

function App() {
  const [users, setUsers] = useState([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState(null)
  const [searchParams] = useSearchParams()
  const navigate = useNavigate()

  const page = useMemo(() => {
    const current = Number(searchParams.get('page') ?? 1)
    return Number.isNaN(current) || current < 1 ? 1 : current
  }, [searchParams])

  useEffect(() => {
    const controller = new AbortController()

    const loadUsers = async (signal) => {
      try {
        setLoading(true)
        setError(null)

        const response = await fetch(apiUrl, { signal })

        if (!response.ok) {
          throw new Error(`API responded with status ${response.status}`)
        }

        const data = await response.json()

        if (!Array.isArray(data)) {
          throw new Error('Invalid response format from API')
        }

        if (data.length === 0) {
          throw new Error('No user records found')
        }

        setUsers(data)
      } catch (err) {
        if (err.name === 'AbortError') {
          return
        }

        setError(err.message ?? 'An unexpected error occurred while loading users.')
      } finally {
        setLoading(false)
      }
    }

    loadUsers(controller.signal)

    return () => {
      controller.abort()
    }
  }, [])

  const totalPages = Math.max(1, Math.ceil(users.length / pageSize))
  const currentPage = Math.min(page, totalPages)
  const startIndex = (currentPage - 1) * pageSize
  const currentUsers = users.slice(startIndex, startIndex + pageSize)

  const goToPage = (nextPage) => {
    navigate(`/users?page=${nextPage}`)
  }

  return (
    <main className="app-shell">
      <section className="hero-panel">
        <h1>API Integration with Exception Handling</h1>
        <p>Fetch user data from a public API and display it in a clean table layout.</p>
      </section>

      <section className="table-panel">
        <div className="table-header">
          <h2>User Directory</h2>
          <p>
            {loading
              ? 'Loading users...'
              : error
              ? 'Unable to load users.'
              : `Showing ${currentUsers.length} of ${users.length} users`}
          </p>
        </div>

        {loading && <div className="status-message">Fetching data from the API...</div>}

        {error && (
          <div className="error-panel">
            <p>{error}</p>
            <button type="button" onClick={() => window.location.reload()}>
              Retry
            </button>
          </div>
        )}

        {!loading && !error && (
          <div className="table-wrapper">
            <table>
              <thead>
                <tr>
                  <th>ID</th>
                  <th>Name</th>
                  <th>Username</th>
                  <th>Email</th>
                  <th>Phone</th>
                  <th>Website</th>
                </tr>
              </thead>
              <tbody>
                {currentUsers.map((user) => (
                  <tr key={user.id}>
                    <td>{user.id}</td>
                    <td>{user.name}</td>
                    <td>{user.username}</td>
                    <td>{user.email}</td>
                    <td>{user.phone}</td>
                    <td>{user.website}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {!loading && !error && users.length > 0 && (
          <div className="pagination-controls">
            <button
              type="button"
              disabled={currentPage === 1}
              onClick={() => goToPage(currentPage - 1)}
            >
              Previous
            </button>
            <span>
              Page {currentPage} of {totalPages}
            </span>
            <button
              type="button"
              disabled={currentPage === totalPages}
              onClick={() => goToPage(currentPage + 1)}
            >
              Next
            </button>
          </div>
        )}
      </section>
    </main>
  )
}

export default App
