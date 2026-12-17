import { Outlet } from 'react-router-dom'

import Navbar from '../Navbar/Navbar'
import Sidebar from '../Sidebar/Sidebar'

const AdminLayout = () => {
    return (
        <>
            <Navbar />

            <main className="app-content">
                <Sidebar />
                {/* Render the active admin page inside the shared layout. */}
                <section className="page-content">
                    <Outlet />
                </section>
            </main>
        </>
    )
}

export default AdminLayout