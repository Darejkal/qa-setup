import React, { useEffect, useMemo, useRef, useState } from "react";

import Activities from "pages/cmp/activites";

const TabActivities = ({caseObject}) => {

  return (
    <Activities caseObject={caseObject} caseId={caseObject?.caseId} />
  );
};

export default TabActivities;
