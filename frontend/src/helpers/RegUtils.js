export const RegUtil = {
  EMAIL: /^[a-zA-Z][\w-.]+[a-zA-Z0-9]@([\w-]+\.)+\w{2,4}$/,
  EMAIL_NO_SPECIAL_CHAR: /^[\w-.]+@([\w-]+\.)+[\w-]{2,4}$/g,
  NO_SPECIAL_CHARACTER: /^[a-zA-Z0-9]*$/,
  NUMBER_AND_CHARACTER: /^(?=.*?\d)(?=.*?[a-zA-Z])[a-zA-Z\d]{7,}$/,
  HEX_COLOR: /^([a-zA-Z0-9]{6,})*$/,
  FLOATREG: /^\d*(\.\d*)?$/,
  NUMBERREG: /^[0-9\b]+$/,
  // WEBSITE_URL: /^(?:http(s)?:\/\/)?[\w.-]+(?:\.[\w.-]+)+[\w\-._~:/?#[\]@!$&'()*+,;=.]+$/,
  // STRINGUTF8:
  //   /^[a-zA-Z0-9_,\-ÀÁÂÃÈÉÊÌÍÒÓÔÕÙÚĂĐĨŨƠàáâãèéêìíòóôõùúăđĩũơƯĂẠẢẤẦẨẪẬẮẰẲẴẶẸẺẼỀẾỂưăạảấầẩẫậắằẳẵặẹẻẽềềểếỄỆỈỊỌỎỐỒỔỖỘỚỜỞỠỢỤỦỨỪễệỉịọỏốồổỗộớờởỡợụủứừỬỮỰỲỴÝỶỸửữựỳỵýỷỹ ]+$/,
  // NO_ALL_SPACE:
  //   /^[a-zA-Z0-9_\-ÀÁÂÃÈÉÊÌÍÒÓÔÕÙÚĂĐĨŨƠàáâãèéêìíòóôõùúăđĩũơƯĂẠẢẤẦẨẪẬẮẰẲẴẶẸẺẼỀẾỂưăạảấầẩẫậắằẳẵặẹẻẽềếềểỄỆỈỊỌỎỐỒỔỖỘỚỜỞỠỢỤỦỨỪễệỉịọỏốồổỗộớờởỡợụủứừỬỮỰỲỴÝỶỸửữựỳỵýỷỹ]+[a-zA-Z0-9_\-ÀÁÂÃÈÉÊÌÍÒÓÔÕÙÚĂĐĨŨƠàáâãèéêìíòóôõùúăđĩũơƯĂẠẢẤẦẨẪẬẮẰẲẴẶẸẺẼỀỀỂưăạảấầẩẫậắằẳẵặẹẻẽềềểỄỆỈỊỌỎỐỒỔỖỘỚỜỞỠỢỤỦỨỪễệỉịọỏốồổỗộớờởỡợụủứừỬỮỰỲỴÝỶỸửữựỳỵýỷỹ\s]*$/,
  SUFIX_POINT: /(\d)(?=(\d{3})+(?!\d))/g,
  // PHONE: /^[0-9\\+](\d{8,14})$/,
  PHONE: /^((\+84|84|0084|0)[1-9]+\d{8,9})$/,
  PHONE_HOTLINE: /^\+?\d{8,14}$/,
  // WEBSITE_URL_2:
  //   /^(?:http(s)?:\/\/)?[\w.-]+(?:\.[\w\\.-]+)+[\w\-\\._~:/?#[\]@!\\$&'\\(\\)\\*\\+,;=.]+$/gm,
  ONLY_STRING: /^[a-zA-Z\b]+$/,
  // BOTH_NUMBER_AND_STRING: /(?=.*[A-Z])(?=.*\d)/,
  BOTH_NUMBER_AND_STRING: /^(?=.*?\d)(?=.*?[a-zA-Z])[a-zA-Z\d]+$/,
  ONLY_NUMBER: /^\d+$/,
  BARCODE_NUMBER: /^\d{13}$/,
  NO_SPECICAL_CHARACTER_MATERIAL: /^[-a-zA-Z0-9]*$/,
  /** match strings that contains white space charracters like \n, \t, \r, space */
  WHITE_SPACE: /\s/,
  VN_TEXT_AND_NO_SPECIAL_CHAR: /^[\p{L}\d\s]+$/u,
  NOT_NUMBER_REGEX: /\D/gi,
};
