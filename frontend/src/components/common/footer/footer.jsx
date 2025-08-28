import { Fragment } from "react";
import { Link } from "react-router-dom";
import { getUser } from "services/localStorage";
const myAccount = JSON.parse(getUser());
const Footer = () => {
  return (
    <Fragment>
      <footer className="footer mt-auto py-3 bg-white text-center">
        <div className="container">
          <span className="text-dark fw-semibold">{myAccount.company} - { myAccount?.subscription ? myAccount?.subscription : 'License'}</span>
        </div>
      </footer>
    </Fragment>
  );
};

export default Footer;
