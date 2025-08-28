
export class SearchDTO {
  skip?: number;
  take?: number;
  searchValue: string;
  filters?: Filter[];
  subTableFilter?: Filter[];
  orderBy?:  OrderBy[];
  columnFilterFns: any
}

export class Filter {
  id: string;
  value: string;
}
export class OrderBy {
  id: string;
  desc: boolean;
}



