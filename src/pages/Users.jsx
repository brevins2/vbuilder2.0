import PropTypes from 'prop-types';
import Footer from '../components/Footer';
import UserTable from '../components/UserTable';

const Users = ({ role }) => {
  return (
    <div className="flex flex-col w-full min-h-[84vh]">
      <div className="flex-grow w-full h-full bg-slate-200 text-blackbg-slate-200">
        {/* <PageTitle text="Users" role={role} /> */}
        <div className="w-full p-4">
          <UserTable role={role} />
        </div>
      </div>

      {/* Footer */}
      <div className="w-full bg-slate-200 my-4">
        <Footer />
      </div>
    </div>
  );
};

Users.propTypes = {
  role: PropTypes.string.isRequired,
};

export default Users;
