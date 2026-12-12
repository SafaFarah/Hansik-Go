import { useState, useContext } from 'react'
import { Navbar } from './components/navbar/Navbar'
import { Route, Routes } from 'react-router-dom'
import Cart from './pages/cart/Cart'
import Home from './pages/home/Home'
import PlaceOrder from './pages/placeOrder/PlaceOrder'
import Footer from './components/Footer/Footer'
import LoginPopup from './components/LoginPopup/LoginPopup'
import { ToastContainer } from 'react-toastify'
import 'react-toastify/dist/ReactToastify.css'
import { StoreContext } from './context/StoreContext'
import ProtectedRoute from './components/ProtectedRoute/ProtectedRoute'
import Verify from './pages/Verify/Verify'
import MyOrders from './pages/MyOrders/MyOrders'
import ResetPassword from './pages/ResetPassword/ResetPassword'
import ScrollToTop from './components/ScrollToTop/ScrollToTop'



const App = () => {

  const { showLogin, setShowLogin } = useContext(StoreContext)

  return (
    <>
      <ScrollToTop />
      {showLogin && (
        <LoginPopup setShowLogin={setShowLogin} />
      )}
      <main className='app'>
        <Navbar setShowLogin={setShowLogin} />
        <Routes>

          {/* Public routes */}
          <Route path='/' element={<Home />} />
          <Route path="/verify" element={<Verify />} />
          <Route path="/reset-password/:token" element={<ResetPassword />} />

          {/* Protected routes */}
          <Route element={<ProtectedRoute />}>
            <Route path="/cart" element={<Cart />} />
            <Route path="/order" element={<PlaceOrder />} />
            <Route path="/orders" element={<MyOrders />} />
          </Route>
        </Routes>
      </main>

      <Footer />
      <ToastContainer />
    </>
  )
}

export default App

