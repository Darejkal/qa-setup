function convertBigIntToString(obj) {
	for (const [key, value] of Object.entries(obj)) {
		if (typeof value === 'bigint') {
			obj[key] = obj[key].toString();
		}
		else if(!(value === null) && typeof value === 'object') {
			convertBigIntToString(value);
		}
	}
	return obj;
}

function convertArrayBigIntToString(objs) {
	objs.forEach(obj => {
		for (const [key, value] of Object.entries(obj)) {
			if (typeof value === 'bigint') {
				obj[key] = obj[key].toString();
			}
			else if(!(value === null) && typeof value === 'object') {
				convertBigIntToString(value);
			}
		}
	})	
	return objs;
}


function convertStringToBigInt(obj) {
	for (let key in obj) {
		if (typeof obj[key] === 'string' && /^\d+$/.test(obj[key])) {
			obj[key] = BigInt(obj[key]);
		}
	}
	return obj;
}

export {
    convertBigIntToString,
    convertStringToBigInt,
	convertArrayBigIntToString
}