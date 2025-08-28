import { OPERATORS } from "./constant";
import { Filter, SearchDTO } from "./SearchDTO";
import { getGlobalSearchColumns, getPrismaOperators } from "./utils";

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


const buildFilterQuery =  (enabledFilters: SearchDTO, modelName) => {

    let usedFilter = {
        take: 10000,
        skip: 0,
        orderBy: []
    };
    const andArray = [];
    const orArray = [];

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
    if (enabledFilters.take) {
        usedFilter.take = Number(enabledFilters.take) // Default to 50 items per page
    }
    if (enabledFilters.skip) {
        const page = Math.max(1, Number(enabledFilters.skip)) // Ensure page is at least 1
        usedFilter.skip = (page - 1) * usedFilter.take // Calculate the number of items to skip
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
