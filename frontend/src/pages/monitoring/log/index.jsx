import Pageheader from "components/pageheader/pageheader";
import SearchPage from "components/Search/components/SearchPage";
import { USER_ROLE } from "configs";
import React from "react";

export default function Logs() {
  const columnsDefault = [
    "customer_id",
    "log_connector_id",
    "raw_log_id",
    "ts_kafka_received_at",
  ];
  return (
    <>
      <Pageheader title="Log" heading="Monitoring" active="Log" />
      <SearchPage
        title="Log"
        logType="raw_log"
        columnsDefault={columnsDefault}
        group={true}
        roles={[USER_ROLE.ADMINISTRATOR, USER_ROLE.OPERATOR]}
      />
    </>
  );
}
