import { Outlet } from 'react-router-dom';
import Sidebar from './Sidebar';
import Header from './Header';
import escudoImg from '../assets/escudo.png';

function Layout() {
    return (
        <div className="d-flex" style={{ height: '100vh', overflow: 'hidden' }}>
            {/* 1. El Menú siempre visible a la izquierda */}
            <Sidebar />

            {/* 2. El área principal a la derecha */}
            <div className="d-flex flex-column flex-grow-1 layout-content-area">
                <div className="watermark-bg" style={{ backgroundImage: `url(${escudoImg})` }}></div>
                
                {/* La Cabecera siempre visible arriba */}
                <Header />

                {/* 3. AQUÍ CAMBIA EL CONTENIDO (Outlet es donde se pintan las páginas) */}
                <div className="container-fluid p-4" style={{ overflowY: 'auto', position: 'relative', zIndex: 1 }}>
                    <Outlet /> 
                </div>
            </div>
        </div>
    );
}

export default Layout;