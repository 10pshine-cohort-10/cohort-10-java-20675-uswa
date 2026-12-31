export default function Pagination({ page, size, totalElements, totalPages, onPageChange }) {
  if (totalPages <= 1) {
    return null
  }

  const first = page * size + 1
  const last = Math.min((page + 1) * size, totalElements)

  return (
    <nav className="pagination" aria-label="Pagination">
      <p className="hint">
        Showing {first} to {last} of {totalElements}
      </p>
      <div className="pagination-buttons">
        <button type="button" className="btn btn-secondary btn-sm" disabled={page === 0} onClick={() => onPageChange(page - 1)}>
          Previous
        </button>
        <span className="pagination-page">
          Page {page + 1} of {totalPages}
        </span>
        <button
          type="button"
          className="btn btn-secondary btn-sm"
          disabled={page >= totalPages - 1}
          onClick={() => onPageChange(page + 1)}
        >
          Next
        </button>
      </div>
    </nav>
  )
}
