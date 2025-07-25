import React, { useContext, useEffect, useState } from 'react'
import './Chat.css'
import RightSideBar from '../../components/RightSideBar/RightSideBar'
import LeftSideBar from '../../components/LeftSideBar/LeftSideBar'
import ChatBox from './../../components/ChatBox/ChatBox';
import { AppContext } from '../../context/AppContext';
const Chat = () => {

  const { chatData, userData } = useContext(AppContext);
  // const [loading, setLoading] = useState(true);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (chatData && userData) {
      setLoading(false);
    }
  },[chatData,userData])

  return (

    <div className='chat'>
      {
        loading
          ? <p className='loading'>Loading...</p>
          : <div className="chat-containor">
            <LeftSideBar />
            <ChatBox />
            <RightSideBar />
          </div>
      }

    </div>
  )
}

export default Chat