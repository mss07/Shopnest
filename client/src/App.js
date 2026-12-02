//components
import Header from './components/header/header.jsx';
import Home from './components/home/Home.jsx';
import DataProvider from './context/dataprovider.jsx';
import { Routes, Route } from 'react-router-dom';
import { Box } from '@mui/material';
import DetailView from './components/details/DetailView.jsx';
import Cart from './components/Cart/Cart.jsx';

function App() {
  return (
    <DataProvider>
      <Header />
      <Box style={{ marginTop: '65px' }}>
        <Routes>
          <Route path='/' element={<Home />} />
          <Route path='/product/:id' element={<DetailView />} />
          <Route path='/Cart' element={<Cart />} />
        </Routes>
      </Box>
    </DataProvider>
  );
}

export default App;
