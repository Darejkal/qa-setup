import { IParserState } from 'features/Management/ParsingRule/stores/interface';
import { IIncidentRuleState } from 'features/IncidentRule/stores/IIncidentRule';
import { IAppState } from './IAppState';
import { IAuthState } from './IAuthState';

type IRootState = {
  app: IAppState,
  auth: IAuthState,
  parserEditor: IParserState,
  incidentRule: IIncidentRuleState,
};

export default IRootState;
