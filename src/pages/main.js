import React, { useEffect } from 'react';
import { Divider } from 'antd';

const Main = () => {

  const test = () => {
    console.log('-----test---');
  } 
  
  useEffect(() => {
    test();
  }, [])

  return (
    <>
      <Divider orientation="left">Главная</Divider>
    </>
  )
}

export default Main;
