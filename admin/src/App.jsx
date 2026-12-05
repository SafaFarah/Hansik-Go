import { Route, Routes, Navigate } from 'react-router-dom'
import { ToastContainer } from 'react-toastify'

import AdminLayout from './components/AdminLayout/AdminLayout'

import Add from './pages/Add/Add'
import List from './pages/List/List'
import Orders from './pages/Orders/Orders'
import OrderDetails from './pages/OrderDetails/OrderDetails'

import 'react-toastify/dist/ReactToastify.css'

const App = () => {

  return (
    <>
      <Routes>
        <Route path="/" element={<AdminLayout />}>
          <Route index element={<Navigate to="/orders" replace />} />
          <Route path="add" element={<Add />} />
          <Route path="list" element={<List />} />
          <Route path="orders" element={<Orders />} />
          <Route path="orders/:orderId" element={<OrderDetails />} />
        </Route>

        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
      <ToastContainer/>
    </>
  )
}

export default App