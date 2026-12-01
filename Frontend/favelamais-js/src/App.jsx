import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import Navbar from './components/Navbar';
import Login from './pages/Login';
import Cadastro from './pages/Cadastro';
import Empresas from './pages/Empresas';
import BancoCurriculos from './pages/BancoCurriculos';
import MeuCurriculo from './pages/MeuCurriculo';
import MuralVagas from './pages/MuralVagas';
import MinhasVagas from './pages/MinhasVagas';
import VitrineServicos from './pages/VitrineServicos';
import MeusServicos from './pages/MeusServicos';
import PainelAdmin from './pages/PainelAdmin';
import Home from './pages/Home';
import RecuperarSenha from './pages/RecuperarSenha';



export default function App() {
  return (
    <BrowserRouter>
      <Navbar />
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/login" element={<Login />} />
        <Route path="/cadastro" element={<Cadastro />} />
        <Route path="/empresas" element={<Empresas />} />
        <Route path="/curriculos" element={<BancoCurriculos />} />
        <Route path="/meu-curriculo" element={<MeuCurriculo />} />
        <Route path="/vagas" element={<MuralVagas />} />
        <Route path="/minhas-vagas" element={<MinhasVagas />} />
        <Route path="/servicos" element={<VitrineServicos />} />
        <Route path="/meus-servicos" element={<MeusServicos />} />
        <Route path="/admin" element={<PainelAdmin />} />
        <Route path="/recuperar-senha" element={<RecuperarSenha />} />
      </Routes>
    </BrowserRouter>
  );
}