import { OPERATORS } from "../constants/FilterConstant";
import { Filter, SearchDTO } from "../dto/SearchDTO";
import { getGlobalSearchColumns, getPrismaOperators } from "./FilterUtil";

const getAndQuery = (filter: Filter, operator) => {
    const value = filter.value;
    const key = filter.id;
   
    const prismaOperators = getPrismaOperators(operator);
    if (key.includes(".")) {
        let [relation, column] = key.split(".");
        if (operator === OPERATORS.BETWEEN) {
            if (!!value[1] && !!value[0]) {
                return {
                    [`${relation}`]: {
                        [`${column}`]: {
                            lte: value[1],
                            gt: value[0]
                        },
                    },
                };
            }
            return;
        }
        return {
            [`${relation}`]: {
                [`${column}`]: {
                    [`${prismaOperators}`]: value
                },
            },
        };

    } else {
        if (operator === OPERATORS.BETWEEN) {
            if (!!value[1] && !!value[0]) {
                return {
                    [`${key}`]: {
                        lte: value[1],
                        gt: value[0]
                    },
                };
            }
            return;
        }
        return {
            [`${key}`]: {
                [`${prismaOperators}`]: value
            },
        };
    }
}

const getFilterSubTable = (filter: Filter) => {
    const table = filter.id;
    const values: any = filter.value;
  
    if (values) {
      return {
        [`${table}`]: {
          some: Object.assign(
            {
              [`${values[0].column}`]: values[0].value,
            },
            {
              [`${values[1].column}`]: values[1].value,
            }
          ),
        },
      };
    }
  };

const buildFilterQuery =  (enabledFilters: SearchDTO, modelName) => {

    let usedFilter = {
        orderBy: []
    };
    const andArray = [];
    const orArray = [];
    let tableFilter;

    if (enabledFilters.filters) {
        enabledFilters.filters.forEach(filter => {
            const operator = enabledFilters.columnFilterFns[filter.id];
            const array = getAndQuery(filter,operator);
            if(array) {
                andArray.push(array);
            }

        })
    }

    if (enabledFilters.searchValue) {  
        const globlaSearchFields = getGlobalSearchColumns(modelName);
        globlaSearchFields.forEach(field => {
            orArray.push({
                [`${field}`] : {
                    contains: enabledFilters.searchValue
                }
            })
        })       
    }

    if (enabledFilters.subTableFilter) {
        enabledFilters.subTableFilter.forEach((filter) => {
          tableFilter = getFilterSubTable(filter);
        });
    }

    if (enabledFilters.take) {
        usedFilter['take'] = Number(enabledFilters.take)
    }
    if (enabledFilters.skip) {
        usedFilter['skip'] = Number(enabledFilters.skip)
    }
    if (enabledFilters.orderBy) {
        enabledFilters.orderBy.forEach(order => {
            const key = order.id;
            const orderValue = order.desc? "desc" : "asc"
            
            if (key.includes(".")) {
                let [relation, column] = key.split(".");
                usedFilter.orderBy.push({
                    [`${relation}`]: {
                        [`${column}`]: orderValue,
                    },
                });
            }
            else {
                usedFilter.orderBy.push({
                    [`${key}`]: orderValue
                })
            }
        })
    }

    if (tableFilter) {
        usedFilter["where"] = tableFilter;
    }

    if (andArray.length > 0  && orArray.length > 0) {
        usedFilter['where'] = {AND : andArray, OR : orArray}
    } else if (andArray.length > 0) {
        usedFilter['where'] = {AND : andArray}
    } else if (orArray.length > 0){
        usedFilter['where'] = {OR : orArray}
    }

    return usedFilter;
}
export default buildFilterQuery;
