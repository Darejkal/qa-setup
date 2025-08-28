import Pageheader from "components/pageheader/pageheader";
import SearchPage from "components/Search/components/SearchPage";
import { USER_ROLE } from "configs";
import React from "react";

export default function Event() {
  const columnsDefault = ["raw_log_id", "virus_name", "computer_ip", "hostname", "matchSingleRule", "matchWindowRule"];
  return (
    <>
      <Pageheader title="Event" heading="Monitoring" active="Event" />
      <SearchPage title="Event" logType="event" columnsDefault={columnsDefault} group={true} roles={[USER_ROLE.ADMINISTRATOR, USER_ROLE.OPERATOR]} />
    </>
  );
}
