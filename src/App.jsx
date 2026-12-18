import { useEffect } from 'react'
import { HashRouter, Navigate, Route, Routes, useLocation, useNavigate } from 'react-router-dom'
import { Sparkles } from 'lucide-react'
import { AppProvider } from './app/AppProvider.jsx'
import SessionGuard from './components/layout/SessionGuard.jsx'
import StarBurstToast from './components/common/StarBurstToast.jsx'
import Home from './pages/Home/Home.jsx'
import Worlds from './pages/Worlds/Worlds.jsx'
import Colors from './pages/Colors/Colors.jsx'
import Numbers from './pages/Numbers/Numbers.jsx'
import Letters from './pages/Letters/Letters.jsx'
import Reading from './pages/Reading/Reading.jsx'
import Books from './pages/Books/Books.jsx'
import Animals from './pages/Animals/Animals.jsx'
import Shapes from './pages/Shapes/Shapes.jsx'
import Memory from './pages/Memory/Memory.jsx'
import Drawing from './pages/Drawing/Drawing.jsx'
import Music from './pages/Music/Music.jsx'
import Focus from './pages/Focus/Focus.jsx'
import Patience from './pages/Patience/Patience.jsx'
import Friendship from './pages/Friendship/Friendship.jsx'
import Potty from './pages/Potty/Potty.jsx'
import Body from './pages/Body/Body.jsx'
import Names from './pages/Names/Names.jsx'
import FineMotor from './pages/FineMotor/FineMotor.jsx'
import Calm from './pages/Calm/Calm.jsx'
import Routine from './pages/Routine/Routine.jsx'
import Adventures from './pages/Adventures/Adventures.jsx'
import HideAndSeek from './pages/Adventures/HideAndSeek.jsx'
import FruitParty from './pages/Adventures/FruitParty.jsx'
import ToyHouse from './pages/Adventures/ToyHouse.jsx'
import ColorBridge from './pages/Adventures/ColorBridge.jsx'
import ShapeRocket from './pages/Adventures/ShapeRocket.jsx'
import PicnicCount from './pages/Adventures/PicnicCount.jsx'
import Rewards from './pages/Rewards/Rewards.jsx'
import Parents from './pages/Parents/Parents.jsx'
import Academy from './pages/Academy/Academy.jsx'

function ScrollToTop() {
  const { pathname } = useLocation()
  useEffect(() => {
    window.scrollTo(0, 0)
  }, [pathname])
  return null
}

function NotFound() {
  const navigate = useNavigate()
  return (
    <div className="game-page not-found-page">
      <main className="not-found">
        <span className="not-found__emoji" aria-hidden="true">
          🧭
        </span>
        <h1>Ops! Esse caminho não existe.</h1>
        <p>Vamos voltar para os mundinhos e escolher uma brincadeira?</p>
        <button type="button" className="btn btn--primary btn--big" onClick={() => navigate('/mundos')}>
          <Sparkles size={24} strokeWidth={2.6} aria-hidden="true" />
          Ver os mundinhos
        </button>
      </main>
    </div>
  )
}

export default function App() {
  return (
    <AppProvider>
      <HashRouter>
        <ScrollToTop />
        <div className="app">
          <Routes>
            <Route path="/" element={<Home />} />
            <Route path="/mundos" element={<Worlds />} />
            <Route path="/cores" element={<Colors />} />
            <Route path="/numeros" element={<Numbers />} />
            <Route path="/letras" element={<Letters />} />
            <Route path="/leitura" element={<Reading />} />
            <Route path="/livros" element={<Books />} />
            <Route path="/animais" element={<Animals />} />
            <Route path="/formas" element={<Shapes />} />
            <Route path="/memoria" element={<Memory />} />
            <Route path="/pintura" element={<Drawing />} />
            <Route path="/musica" element={<Music />} />
            <Route path="/concentracao" element={<Focus />} />
            <Route path="/paciencia" element={<Patience />} />
            <Route path="/amizade" element={<Friendship />} />
            <Route path="/desfralde" element={<Potty />} />
            <Route path="/corpo" element={<Body />} />
            <Route path="/nomes" element={<Names />} />
            <Route path="/dedinhos" element={<FineMotor />} />
            <Route path="/calma" element={<Calm />} />
            <Route path="/rotina" element={<Routine />} />
            <Route path="/aventuras" element={<Adventures />} />
            <Route path="/aventuras/esconde-esconde" element={<HideAndSeek />} />
            <Route path="/aventuras/festa-das-frutas" element={<FruitParty />} />
            <Route path="/aventuras/casinha-dos-brinquedos" element={<ToyHouse />} />
            <Route path="/aventuras/ponte-das-cores" element={<ColorBridge />} />
            <Route path="/aventuras/foguete-das-formas" element={<ShapeRocket />} />
            <Route path="/aventuras/piquenique-contado" element={<PicnicCount />} />
            <Route path="/recompensas" element={<Rewards />} />
            <Route path="/academia" element={<Academy />} />
            <Route path="/pais" element={<Parents />} />
            <Route path="/mundos/*" element={<Navigate to="/mundos" replace />} />
            <Route path="*" element={<NotFound />} />
          </Routes>
          <SessionGuard />
          <StarBurstToast />
        </div>
      </HashRouter>
    </AppProvider>
  )
}
