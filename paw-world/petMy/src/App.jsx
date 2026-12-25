import React, { useEffect } from 'react'
import { Route, Routes } from 'react-router-dom'
import { useUser, useAuth } from '@clerk/clerk-react'
import Login from './pages/Login'
import Feed from './pages/Feed'
import Messages from './pages/Messages'
import ChatBox from './pages/ChatBox'
import Connections from './pages/Connections'
import Discover from './pages/Discover'
import Profile from './pages/Profile'
import CreatePost from './pages/CreatePost'
import { Toaster } from 'react-hot-toast'
import Layout from './pages/Layout'
import Loading from './components/Loading'
import { useDispatch } from 'react-redux'
import { fetchUser } from './features/user/userSlice'

const App = () => {
  const { user, isLoaded } = useUser()
  const { getToken } = useAuth()
  const dispatch = useDispatch()

  useEffect(() => {
    const fetchData = async () => {
      if (user) {
        try {
          const token = await getToken()
          console.log(token)
          dispatch(fetchUser({ token, id: user.id }))
        } catch (error) {
          console.error('Error fetching token:', error)
        }
      }
    }

    fetchData()
  }, [user, getToken, dispatch])

  if (!isLoaded) {
    return <div><Loading /></div>
  }

  return (
    <>
      <Toaster />
      <Routes>
        <Route path="/" element={user ? <Layout /> : <Login />}>
          <Route index element={<Feed />} />
          <Route path="messages" element={<Messages />} />
          <Route path="messages/:userId" element={<ChatBox />} />
          <Route path="message/:userId" element={<ChatBox />} />
          <Route path="connections" element={<Connections />} />
          <Route path="discover" element={<Discover />} />
          <Route path="profile" element={<Profile />} />
          <Route path="profile/:profileId" element={<Profile />} />
          <Route path="create-post" element={<CreatePost />} />
        </Route>
      </Routes>
    </>
  )
}

export default App