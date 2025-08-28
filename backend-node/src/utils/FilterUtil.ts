import { SearchDTO } from "../dto/SearchDTO";
import * as searchConstant from "../constants/FilterConstant";
import { MAPOPERATOR } from "../constants/FilterConstant";

export const getSearchModel = (req) => {
    const enabledFilters = new SearchDTO();

    if (req.query?.globalFilter) {
        enabledFilters.searchValue = req.query.globalFilter;
    }

    if (req.query?.filters) {
        // This needs to be parsed into object first, because we are retrieving this from a request query, which is basically just a string.
        enabledFilters.filters = JSON.parse(req.query.filters);
    }
    if (req.query?.subTableFilter) {
        // This needs to be parsed into object first, because we are retrieving this from a request query, which is basically just a string.
        enabledFilters.subTableFilter = JSON.parse(req.query.subTableFilter);
    }
    if (req.query?.sorting) {
        // This needs to be parsed into object first, because we are retrieving this from a request query, which is basically just a string.
        enabledFilters.orderBy = JSON.parse(req.query.sorting);
    }

    if (req.query?.start) {
        enabledFilters.skip = req.query.start;
    }
    
    if (req.query?.size) {
        enabledFilters.take = req.query.size;
    }
    if (req.query?.columnFilterFns) {
        enabledFilters.columnFilterFns = JSON.parse(req.query.columnFilterFns);
    }

    return enabledFilters
}

export const getGlobalSearchColumns = (modelName) => {
    switch (modelName) {
        case searchConstant.USER_MODEL_NAME:
            return searchConstant.USER_GLOBAL_SEARCH;
        case searchConstant.ROLE_MODEL_NAME:
            return searchConstant.ROLE_GLOBAL_SEARCH;
        case searchConstant.FEATURE_MODEL_NAME:
            return searchConstant.FEATURE_GLOBAL_SEARCH;
        case searchConstant.OAUTH_CLIENT_MODEL_NAME:
            return searchConstant.OAUTH_CLIENT_GLOBAL_SEARCH;
        case searchConstant.CASE_MODEL_NAME:
            return searchConstant.CASE_GLOBAL_SEARCH;
        default:
            return [];
    }
     
}

export const getPrismaOperators = (operator) => {
    return MAPOPERATOR[operator]? MAPOPERATOR[operator] : 'contains';
     
}