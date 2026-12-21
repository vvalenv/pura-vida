import { Route, Routes } from 'react-router-dom'
import { Init } from './pages/init.jsx'
import { Accomodation } from './pages/accomodations.jsx'
import { Experience } from './pages/experiences.jsx'
import { Gastronomy } from './pages/gastronomy.jsx'
import { Houses } from './pages/houses.jsx'
import { Us } from './pages/us.jsx'
import { Login } from './pages/login.jsx'
import { Surf } from './pages/surf.jsx'
import { Admin } from './pages/admin.jsx'
import { RutaProtegida } from './components/RutaProtegida.jsx'
import ScrollToHash from './functions/scrolltohash.jsx'

function App() {
  return (
    <>
      <ScrollToHash />
      <Routes>
        <Route path="/" element={<Init />} />
        <Route path="/hospedajes" element={<Accomodation />} />
        <Route path="/hospedajes/casas" element={<Houses />} />
        <Route path="/surf" element={<Surf />} />
        <Route path="/gastronomia" element={<Gastronomy />} />
        <Route path="/experiencias" element={<Experience />} />
        <Route path="/nosotros" element={<Us />} />
        <Route path="/login" element={<Login />} />
        <Route
          path="/admin"
          element={
            <RutaProtegida roles={['admin']}>
              <Admin />
            </RutaProtegida>
          }
        />
      </Routes>
    </>
  )
}

export default App
