import React, { useState, useEffect } from 'react';
import axios from 'axios';
import Cookies from 'js-cookie';

const Notification = () => {
  const api_link = import.meta.env.VITE_REACT_APP_API_LINK_VLEARNED;
  const [notifications, setNotifications] = useState([]);
  const [selectedTag, setSelectedTag] = useState('All Notifications');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [currentNotification, setCurrentNotification] = useState(null);
  const [userId, setUserId] = useState('');

  useEffect(() => {
    // Retrieve the user's name from local storage
    // const storedUserId = localStorage.getItem('UserId');
    const storedUserId = Cookies.get('UserId');
    if (storedUserId) {
      setUserId(storedUserId);
    }
  }, []);

  // Define tags array here
  const tags = ['All Notifications', 'Unread', 'Read'];

  useEffect(() => {
    // Replace with actual user ID from context or local storage
    axios
      .get(`${api_link}/notifications/${userId}`)
      .then((response) => {
        setNotifications(response.data);
      })
      .catch((error) => {
        console.error('Error fetching notifications:', error.response.data);
      });
  }, []);

  const handleNotificationClick = (id) => {
    axios
      .put(`${api_link}/notifications/${id}`)
      .then(() => {
        const updatedNotifications = notifications.map((notification) => {
          if (notification.id === id) {
            return { ...notification, readStatus: true };
          }
          return notification;
        });
        setNotifications(updatedNotifications);
        const notification = updatedNotifications.find(
          (notif) => notif.id === id,
        );
        setCurrentNotification(notification);
        setIsModalOpen(true);
      })
      .catch((error) => {
        console.error(
          'Error updating notification status:',
          error.response.data,
        );
      });
  };

  const closeModal = () => {
    setIsModalOpen(false);
  };

  const filteredNotifications =
    selectedTag === 'All Notifications'
      ? notifications
      : notifications.filter((notification) =>
          selectedTag === 'Unread'
            ? !notification.read_status
            : notification.read_status,
        );

  return (
    <div className="w-full bg-white">
      <h2 className="pt-4 pl-4 text-xl font-semibold">All Notifications</h2>
      <div className="w-full p-4 border-b border-gray-300">
        <div className="w-full p-2 border border-gray-200 rounded-lg md:w-1/2">
          <select
            id="filter"
            value={selectedTag}
            onChange={(e) => setSelectedTag(e.target.value)}
            className="block w-full py-2 pl-3 pr-10 mt-1 text-base border-gray-300 rounded-md focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm"
          >
            {tags.map((tag) => (
              <option key={tag} value={tag}>
                {tag}
              </option>
            ))}
          </select>
        </div>
      </div>

      {filteredNotifications.length > 0 ? (
        <ul className="border-b border-gray-200 divide-y divide-gray-200">
          {filteredNotifications.map((notification) => (
            <li
              key={notification.id}
              className={`p-4 cursor-pointer ${notification.read_status ? 'bg-white' : 'bg-gray-100'}`}
              onClick={() => handleNotificationClick(notification.id)}
            >
              <div className="flex items-start">
                <img
                  src="https://via.placeholder.com/150"
                  alt="User Avatar"
                  className="w-10 h-10 mr-4 rounded-full"
                />
                <div className="flex-grow">
                  <div className="flex items-center justify-between">
                    <h4 className="text-sm font-medium">Notification</h4>
                    <span className="text-xs text-gray-500">
                      {new Date(notification.created_at).toLocaleTimeString()}
                    </span>
                  </div>
                  <p className="text-sm text-gray-600">
                    {notification.message}
                  </p>
                </div>
              </div>
            </li>
          ))}
        </ul>
      ) : (
        <div className="p-4 text-center text-gray-500">
          No notifications received.
        </div>
      )}

      {isModalOpen && currentNotification && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-50">
          <div className="w-11/12 max-w-md p-6 bg-white rounded-lg shadow-lg">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-lg font-semibold">Notification</h2>
              <button
                className="text-gray-500 hover:text-gray-700"
                onClick={closeModal}
              >
                Close
              </button>
            </div>
            <p>{currentNotification.message}</p>
          </div>
        </div>
      )}
    </div>
  );
};

export default Notification;
