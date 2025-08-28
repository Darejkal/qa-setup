type ConditionData = {
  id?: number;
  filterId?: number;
  operatorId?: number;
  orderExp?: number;
  leftExp?: string;
  rightExp?: string;
};
type RuleCommon = {
  id?: number;
  name?: string;
  status?: boolean;
  description?: string;
  origin?: boolean | object;
  severity?: number;
  groups?: string | object;
  createdBy?: string;
  createdAt?: string;
  modifiedBy?: string;
  modifiedAt?: string;
  type?: string;
};

type FilterData = {
  id?: number;
  ruleId?: number;
  bBName?: string;
  dataTypes?: string;
  groupBySame?: string;
  groupByDiff?: string;
  size?: number;
  unit?: string;
  formula?: string;
};
export type IRuleData = {
  rule: RuleCommon;
  filter: FilterData;
  conditions: ConditionData[];
};
export type IBBData = {
  filter: FilterData;
  conditions: ConditionData;
};
export type IPrefilterData = {
  id: number;
  name: string;
};
