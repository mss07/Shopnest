import { AppBar, Box, Toolbar } from '@mui/material';
import { styled } from '@mui/material/styles';
import { Link } from 'react-router-dom';

//components
import Search from './search';
import CustomButtons from './custombuttons';

const StyledHeader = styled(AppBar)(() => ({
  background: '#8A2BE2',
}));

const StyledLink = styled(Link)(() => ({
  marginLeft: '12%',
  lineHeight: 0,
  textDecoration: 'none',
  color: 'inherit',
}));

const CustomButtonWrapper = styled(Box)(() => ({
  margin: '0 5% 0 auto',
}));

function Header() {
  const logourl =
    'https://see.fontimg.com/api/rf5/Rpx1A/YjI2MDEzZjc5MzdhNGUzNGEwNmNmZGM1MWMxMzhiYzUub3Rm/U2hvcG5lc3Q/miracles-autumn.png?r=fs&h=85&w=1250&fg=FFFEF8&bg=FFFFFF&tb=1&s=68';
  return (
    <StyledHeader>
      <Toolbar>
        <StyledLink to='/'>
          <img
            src={logourl}
            alt='logo'
            style={{ width: 75, color: '#ffffff' }}
          />
          <Box style={{ display: 'flex' }}>
            {/* <Subheading>ShopNest&nbsp; */}
            {/* <Box component="span" style={{color:"#FFE500"}}>Plus</Box> */}
            {/* </Subheading> */}
            {/* <Plusimage src={ 'https://static-assets-web.flixcart.com/www/linchpin/fk-cp-zion/img/plus_aef861.png'} alt='sublogo'></Plusimage> */}
          </Box>
        </StyledLink>
        <Search />
        <CustomButtonWrapper>
          <CustomButtons />
        </CustomButtonWrapper>
      </Toolbar>
    </StyledHeader>
  );
}

export default Header;
