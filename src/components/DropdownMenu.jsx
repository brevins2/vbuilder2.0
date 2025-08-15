import React from 'react';
import PropTypes from 'prop-types';
import { User } from 'lucide-react';

const DropdownMenu = ({ onProfile, toggleDropdown }) => {
  const handleOpenProfile = () => {
    onProfile();
    toggleDropdown();
  };

  return (
    <div className="absolute z-50 w-40 rounded-lg rounded-t-none shadow-lg right-4 md:right-60 bg-background top-[72px]">
      <ul>
        <li>
          <button
            onClick={handleOpenProfile}
            className="block w-full px-4 py-2 text-lg text-left hover:text-black hover:bg-slate-200"
          >
            <User className="inline-block" size={15} />
            <span className="pl-3">Profile</span>
          </button>
        </li>
        {/* <li>
          <button
            onClick={() => alert('Under development')}
            className="block w-full px-4 py-2 text-sm text-left text-gray-700 hover:bg-gray-200"
          >
            <BellRing className="inline-block" size={15} />
            <span className="pl-3">Notifications</span>
          </button>
        </li> */}
        {/* <li>
          <button
            onClick={() => {
              handleLogout();
            }}
            className="block w-full px-4 py-2 text-lg text-left hover:text-black hover:bg-slate-200"
          >
            <LogOut className="inline-block" size={15} />
            <span className="pl-3">Logout</span>
          </button>
        </li> */}
      </ul>
    </div>
  );
};

DropdownMenu.propTypes = {
  toggleDropdown: PropTypes.func.isRequired,
  onProfile: PropTypes.func.isRequired,
};

export default DropdownMenu;