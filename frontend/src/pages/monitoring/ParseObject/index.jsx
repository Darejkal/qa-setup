import Pageheader from "components/pageheader/pageheader";
import SearchPage from "components/Search/components/SearchPage";
import { USER_ROLE } from "configs";
import React from "react";

export default function ParsedObject() {
  const columnsDefault = ["raw_log_id", "id", "virus_name", "computer_ip", "hostname", "category", "user_name"];
  return (
    <>
      <Pageheader title="Parsed Log" heading="Monitoring" active="Parsed Log" />
      <SearchPage
        title="Parsed Log"
        logType="parsed_object"
        columnsDefault={columnsDefault}
        group={true}
        roles={[USER_ROLE.ADMINISTRATOR, USER_ROLE.OPERATOR]}
      />
    </>
  );
}
