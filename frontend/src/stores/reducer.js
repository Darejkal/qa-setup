import { combineReducers } from "redux";

// reducers
import app from "stores/reducers/app.reducer";
import auth from "stores/reducers/auth.reducer";
import theme from "stores/reducers/theme.reducer";
import parserEditor from "pages/management/ParsingRule/stores/reducer";
import fieldReducer from "stores/reducers/fields.reducer";

const reducers = combineReducers({
  app,
  auth,
  theme,
  parserEditor,
  fieldReducer,
});

export default reducers;
