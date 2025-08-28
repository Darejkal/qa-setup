import React from 'react';
import Pageheader from "components/pageheader/pageheader";
import { MENU } from 'configs/menuNavbar';
import { USER_ROLE } from 'configs';
import Email from './Email';

export default function EmailAndTimeManagement() {

  return (
    <>
      <Pageheader title={MENU.Settings.EmailAndTime} />
      <Email roles={[USER_ROLE.ADMINISTRATOR]} />
    </>
  );
}
