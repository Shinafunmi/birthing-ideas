import React, { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { dummyPostsData, dummyUserData } from '../assets/assets'
import Loading from '../components/Loading'
import UserProfileInfo from '../components/UserProfileInfo'
import PostCard from '../components/PostCard'
import moment from 'moment'
import ProfileModel from '../components/ProfileModel'
import { useAuth } from '@clerk/clerk-react'
import { toast } from 'react-hot-toast'
import { useSelector } from 'react-redux'

const Profile = () => {


  const currentUser = useSelector((state) => state.user?.currentUser) ?? dummyUserData;

  const { getToken } = useAuth() // Assuming you have a function to get the token
  const { profileId } = useParams()
  const [user, setUser] = useState(null)
  const [posts, setPosts] = useState([])
  const [activeTab, setActiveTab] = useState('posts')
  const [showEdit, setShowEdit] = useState(false)

  const fetchUser = async (profileId) => {
    try {
      const token = await getToken();

      const response = await fetch(`/api/user/data/${profileId}`, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      if (!response.ok) {
        const rawText = await response.text();
        console.error(`HTTP ${response.status} from /api/user/data/${profileId}:`, rawText);
        toast.error(`Server error (${response.status})`);
        return;
      }

      const userData = await response.json();

      if (userData.success) {
        setUser(userData.profile);
        setPosts(userData.posts || []);
      } else {
        toast.error(userData.message || 'Failed to fetch user data');
      }
    } catch (error) {
      // console.error('Error fetching user data:', error); 
      // toast.error('An error occurred while fetching user data');
      toast.error('An error occurred while fetching user data');
    }
  }

  useEffect(() => {
    if (profileId) {
      fetchUser(profileId)
    } else {
      fetchUser(currentUser._id) // Fetch current user data if no profileId is provided
    }
  }, [profileId, currentUser])

  
  return user ? (
    <div className='relative h-full overflow-y-scroll bg-gray-50 p-6'>
      <div className='max-w-3xl mx-auto'>
        {/* Profile card */}
        <div className='bg-white rounded-2xl shadow overflow-hidden'>
          {/* Cover photo */}
          <div className='h-40 md:h-56 bg-linear-to-r from-indigo-200 via-purple-200 to-pink-200'>
            {user.cover_photo && <img src={user.cover_photo} alt='' className='w-full h-full object-cover' />}
          </div>

          {/* User Info */}
          <UserProfileInfo user={user} posts={posts} profileId={profileId} setShowEdit={setShowEdit} />
        </div>

        {/* tabs */}
        <div className='mt-6'>
          <div className='bg-white rounded-xl shadow p-1 flex max-w-md mx-auto'>
            {['posts', 'media', 'likes'].map((tab) => (
              <button
                onClick={() => setActiveTab(tab)}
                key={tab}
                className={`flex-1 px-4 py-2 text-sm font-medium rounded-lg transition-colors cursor-pointer ${
                  activeTab === tab ? 'bg-indigo-600 text-white' : 'text-gray-600 hover:text-gray-900'
                }`}
              >
                {tab.charAt(0).toUpperCase() + tab.slice(1)}
              </button>
            ))}
          </div>

          {/* Posts */}
          {activeTab === 'posts' && (
            <div className='mt-6 flex flex-col items-center gap-6'>
              {posts.map((post) => (
                <PostCard key={post._id} post={post} />
              ))}
            </div>
          )}

          {/* Media */}
          {activeTab === 'media' && (
            <div className='mt-6 flex flex-wrap max-w-6xl gap-3'>
              {posts.flatMap((post) => // filter
                (post.image_urls || []).map((image, index) => (
                  <Link target='_blank' to={`/post/${post._id}`} key={`${post._id}-${index}`} className='block w-64'>
                    <img src={image} key={index}  className='w-full h-40 object-cover rounded-lg' alt='' />
                    <p className='absolute bottom-0 right-0 text-xs p-1 px-3 backdrop-blur-xl text-white opacity-0 group-hover:opacity-100 transition duration-300'>Posted {moment(post.createdAt).fromNow()} </p>
                  </Link>
                ))
              )}
            </div>
          )}
        </div>
      </div>
      {showEdit && <ProfileModel  setShowEdit={setShowEdit} />}
    </div>
  ) : (
    <Loading />
  )
}

export default Profile