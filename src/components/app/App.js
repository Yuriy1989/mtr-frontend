import { Routes, Route } from 'react-router-dom';
import Main from '../../pages/main';
import Users from '../../pages/users';

function App() {
  return (
    <Routes>
        <Route path='/' element={<Main />} />
        <Route path='/users' element={<Users />} />
    </Routes>
  );
}

export default App;
