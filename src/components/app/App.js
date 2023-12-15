import { Router, Routes, Route } from 'react-router-dom';
import Main from '../../pages/main';
import Users from '../../pages/users';

function App() {
  return (
    <Router>
      <Routes>
        <Main/>
      </Routes>
    </Router>
  );
}

export default App;
