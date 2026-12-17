import './List.css'
import api from '../../services/api'
import { useState, useEffect, useCallback } from 'react'
import { toast } from 'react-toastify'
import { Utensils, Trash2 } from "lucide-react"

const List = () => {

  const [list, setList] = useState([]);
  const [selectedFood, setSelectedFood] = useState(null)
  const [isDeleting, setIsDeleting] = useState(false)
  const [isLoading, setIsLoading] = useState(true)
  const [hasError, setHasError] = useState(false)

  const fetchList = useCallback(async () => {
    setIsLoading(true)
    setHasError(false)

    try {
      const response = await api.get('/food/list')
      setList(response.data.data || [])
    } catch (error) {
      setHasError(true)
      toast.error(
        error.response?.data?.message || 'Failed to fetch food items.'
      )
    } finally {
      setIsLoading(false)
    }
  }, [])

  const removeFood = async () => {
    if (!selectedFood || isDeleting) return
    try {
      setIsDeleting(true)
      const response = await api.delete(`/admin/food/${selectedFood._id}`)

      if (!response.data.success) {
        toast.error(response.data.message || 'Failed to remove food.')
        return
      }
      setList((prevList) =>
        prevList.filter((item) => item._id !== selectedFood._id)
      )
      toast.success(response.data.message)
      setSelectedFood(null)
    } catch (error) {
      console.error("Error removing food:", error)

      toast.error(
        error.response?.data?.message || "Failed to remove food."
      )
    } finally {
      setIsDeleting(false)
    }
  }

  useEffect(() => {
    fetchList()
  }, [fetchList])

  return (
    <div className='list add flex-col'>
      <p className="list-title">All Food Items</p>
      {isLoading ? (
        <div className="list-state loading-state">
          <span className="loading-spinner" />
          <p>Loading food items...</p>
        </div>
      ) : hasError ? (
        <div className="list-state error-state">
          <p>Unable to load food items.</p>
          <button onClick={fetchList} className="retry-btn">
            Try Again
          </button>
        </div>
      ) : list.length === 0 ? (
        <div className="list-state empty-state">
          <div className="empty-icon">
            <Utensils size={28} />
          </div>
          <h3>No food items yet</h3>
          <p>
            Your food list is currently empty.
            Add your first food item to get started.
          </p>
        </div>
      ) : (
        <div className="list-table">
          <div className="list-table-format title">
            <b>Image</b>
            <b>Name</b>
            <b>Category</b>
            <b>Price</b>
            <b>Action</b>
          </div>
          {list.map((item) => (
            <div key={item._id} className="list-table-format">
              <img src={`${import.meta.env.VITE_SERVER_URL}/images/${item.image}`} alt={item.name} />
              <p>{item.name}</p>
              <p>{item.category}</p>
              <p>${(item.priceCent / 100).toFixed(2)}</p>
              <button onClick={() => setSelectedFood(item)}
                className="delete-btn">
                <Trash2 />
              </button>
            </div>
          ))}
        </div>
      )}

      {selectedFood && (
        <div className="modal-overlay">
          <div className="delete-modal">
            <h3>Delete food item?</h3>
            <p>Are you sure you want to delete this item?</p>
            <div className="modal-actions">
              <button
                className="cancel-btn"
                onClick={() => setSelectedFood(null)}
                disabled={isDeleting}
              >
                Cancel
              </button>
              <button
                className="confirm-delete-btn"
                onClick={removeFood}
                disabled={isDeleting}
              >
                {isDeleting ? "Deleting..." : "Delete"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
export default List