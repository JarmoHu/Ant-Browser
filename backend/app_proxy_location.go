package backend

import (
	"encoding/json"
	"fmt"
	"strings"
	"time"
)

type ProxyLocationResolveResult struct {
	ProxyId    string                `json:"proxyId"`
	Ok         bool                  `json:"ok"`
	Auto       bool                  `json:"auto"`
	Source     string                `json:"source"`
	Error      string                `json:"error"`
	IP         string                `json:"ip"`
	Country    string                `json:"country"`
	Region     string                `json:"region"`
	City       string                `json:"city"`
	Timezone   string                `json:"timezone"`
	Lang       string                `json:"lang"`
	Health     *ProxyIPHealthResult  `json:"health,omitempty"`
	Alternates []ProxyLocationOption `json:"alternates,omitempty"`
	ResolvedAt string                `json:"resolvedAt"`
}

type ProxyLocationOption struct {
	Label    string `json:"label"`
	Timezone string `json:"timezone"`
	Lang     string `json:"lang"`
}

var countryLocaleDefaults = map[string]ProxyLocationOption{
	// 东亚与东南亚
	"CN": {Label: "中国", Timezone: "Asia/Shanghai", Lang: "zh-CN"},
	"HK": {Label: "中国香港", Timezone: "Asia/Hong_Kong", Lang: "zh-HK"},
	"MO": {Label: "中国澳门", Timezone: "Asia/Macau", Lang: "zh-MO"},
	"TW": {Label: "中国台湾", Timezone: "Asia/Taipei", Lang: "zh-TW"},
	"JP": {Label: "日本", Timezone: "Asia/Tokyo", Lang: "ja-JP"},
	"KR": {Label: "韩国", Timezone: "Asia/Seoul", Lang: "ko-KR"},
	"KP": {Label: "朝鲜", Timezone: "Asia/Pyongyang", Lang: "ko-KP"},
	"MN": {Label: "蒙古", Timezone: "Asia/Ulaanbaatar", Lang: "mn-MN"},
	"SG": {Label: "新加坡", Timezone: "Asia/Singapore", Lang: "en-SG"},
	"MY": {Label: "马来西亚", Timezone: "Asia/Kuala_Lumpur", Lang: "ms-MY"},
	"TH": {Label: "泰国", Timezone: "Asia/Bangkok", Lang: "th-TH"},
	"VN": {Label: "越南", Timezone: "Asia/Ho_Chi_Minh", Lang: "vi-VN"},
	"PH": {Label: "菲律宾", Timezone: "Asia/Manila", Lang: "en-PH"},
	"ID": {Label: "印度尼西亚", Timezone: "Asia/Jakarta", Lang: "id-ID"},
	"KH": {Label: "柬埔寨", Timezone: "Asia/Phnom_Penh", Lang: "km-KH"},
	"LA": {Label: "老挝", Timezone: "Asia/Vientiane", Lang: "lo-LA"},
	"MM": {Label: "缅甸", Timezone: "Asia/Yangon", Lang: "my-MM"},
	"BN": {Label: "文莱", Timezone: "Asia/Brunei", Lang: "ms-BN"},
	"TL": {Label: "东帝汶", Timezone: "Asia/Dili", Lang: "pt-TL"},

	// 南亚与中亚
	"IN": {Label: "印度", Timezone: "Asia/Kolkata", Lang: "en-IN"},
	"PK": {Label: "巴基斯坦", Timezone: "Asia/Karachi", Lang: "ur-PK"},
	"BD": {Label: "孟加拉国", Timezone: "Asia/Dhaka", Lang: "bn-BD"},
	"LK": {Label: "斯里兰卡", Timezone: "Asia/Colombo", Lang: "si-LK"},
	"NP": {Label: "尼泊尔", Timezone: "Asia/Kathmandu", Lang: "ne-NP"},
	"BT": {Label: "不丹", Timezone: "Asia/Thimphu", Lang: "dz-BT"},
	"MV": {Label: "马尔代夫", Timezone: "Indian/Maldives", Lang: "dv-MV"},
	"AF": {Label: "阿富汗", Timezone: "Asia/Kabul", Lang: "fa-AF"},
	"KZ": {Label: "哈萨克斯坦", Timezone: "Asia/Almaty", Lang: "kk-KZ"},
	"UZ": {Label: "乌兹别克斯坦", Timezone: "Asia/Tashkent", Lang: "uz-UZ"},
	"KG": {Label: "吉尔吉斯斯坦", Timezone: "Asia/Bishkek", Lang: "ky-KG"},
	"TJ": {Label: "塔吉克斯坦", Timezone: "Asia/Dushanbe", Lang: "tg-TJ"},
	"TM": {Label: "土库曼斯坦", Timezone: "Asia/Ashgabat", Lang: "tk-TM"},

	// 中东与西亚
	"AE": {Label: "阿联酋", Timezone: "Asia/Dubai", Lang: "ar-AE"},
	"SA": {Label: "沙特阿拉伯", Timezone: "Asia/Riyadh", Lang: "ar-SA"},
	"TR": {Label: "土耳其", Timezone: "Europe/Istanbul", Lang: "tr-TR"},
	"IL": {Label: "以色列", Timezone: "Asia/Jerusalem", Lang: "he-IL"},
	"QA": {Label: "卡塔尔", Timezone: "Asia/Qatar", Lang: "ar-QA"},
	"KW": {Label: "科威特", Timezone: "Asia/Kuwait", Lang: "ar-KW"},
	"OM": {Label: "阿曼", Timezone: "Asia/Muscat", Lang: "ar-OM"},
	"BH": {Label: "巴林", Timezone: "Asia/Bahrain", Lang: "ar-BH"},
	"JO": {Label: "约旦", Timezone: "Asia/Amman", Lang: "ar-JO"},
	"LB": {Label: "黎巴嫩", Timezone: "Asia/Beirut", Lang: "ar-LB"},
	"IQ": {Label: "伊拉克", Timezone: "Asia/Baghdad", Lang: "ar-IQ"},
	"IR": {Label: "伊朗", Timezone: "Asia/Tehran", Lang: "fa-IR"},
	"SY": {Label: "叙利亚", Timezone: "Asia/Damascus", Lang: "ar-SY"},
	"YE": {Label: "也门", Timezone: "Asia/Aden", Lang: "ar-YE"},
	"PS": {Label: "巴勒斯坦", Timezone: "Asia/Gaza", Lang: "ar-PS"},
	"GE": {Label: "格鲁吉亚", Timezone: "Asia/Tbilisi", Lang: "ka-GE"},
	"AM": {Label: "亚美尼亚", Timezone: "Asia/Yerevan", Lang: "hy-AM"},
	"AZ": {Label: "阿塞拜疆", Timezone: "Asia/Baku", Lang: "az-AZ"},

	// 北美与中美洲
	"US": {Label: "美国", Timezone: "America/New_York", Lang: "en-US"},
	"CA": {Label: "加拿大", Timezone: "America/Toronto", Lang: "en-CA"},
	"MX": {Label: "墨西哥", Timezone: "America/Mexico_City", Lang: "es-MX"},
	"GT": {Label: "危地马拉", Timezone: "America/Guatemala", Lang: "es-GT"},
	"BZ": {Label: "伯利兹", Timezone: "America/Belize", Lang: "en-BZ"},
	"SV": {Label: "萨尔瓦多", Timezone: "America/El_Salvador", Lang: "es-SV"},
	"HN": {Label: "洪都拉斯", Timezone: "America/Tegucigalpa", Lang: "es-HN"},
	"NI": {Label: "尼加拉瓜", Timezone: "America/Managua", Lang: "es-NI"},
	"CR": {Label: "哥斯达黎加", Timezone: "America/Costa_Rica", Lang: "es-CR"},
	"PA": {Label: "巴拿马", Timezone: "America/Panama", Lang: "es-PA"},

	// 加勒比海地区
	"CU": {Label: "古巴", Timezone: "America/Havana", Lang: "es-CU"},
	"JM": {Label: "牙买加", Timezone: "America/Jamaica", Lang: "en-JM"},
	"HT": {Label: "海地", Timezone: "America/Port-au-Prince", Lang: "fr-HT"},
	"DO": {Label: "多米尼加", Timezone: "America/Santo_Domingo", Lang: "es-DO"},
	"PR": {Label: "波多黎各", Timezone: "America/Puerto_Rico", Lang: "es-PR"},
	"BS": {Label: "巴哈马", Timezone: "America/Nassau", Lang: "en-BS"},
	"BB": {Label: "巴巴多斯", Timezone: "America/Barbados", Lang: "en-BB"},
	"TT": {Label: "特立尼达和多巴哥", Timezone: "America/Port_of_Spain", Lang: "en-TT"},

	// 南美洲
	"BR": {Label: "巴西", Timezone: "America/Sao_Paulo", Lang: "pt-BR"},
	"AR": {Label: "阿根廷", Timezone: "America/Argentina/Buenos_Aires", Lang: "es-AR"},
	"CL": {Label: "智利", Timezone: "America/Santiago", Lang: "es-CL"},
	"CO": {Label: "哥伦比亚", Timezone: "America/Bogota", Lang: "es-CO"},
	"PE": {Label: "秘鲁", Timezone: "America/Lima", Lang: "es-PE"},
	"VE": {Label: "委内瑞拉", Timezone: "America/Caracas", Lang: "es-VE"},
	"EC": {Label: "厄瓜多尔", Timezone: "America/Guayaquil", Lang: "es-EC"},
	"BO": {Label: "玻利维亚", Timezone: "America/La_Paz", Lang: "es-BO"},
	"PY": {Label: "巴拉圭", Timezone: "America/Asuncion", Lang: "es-PY"},
	"UY": {Label: "乌拉圭", Timezone: "America/Montevideo", Lang: "es-UY"},
	"GY": {Label: "圭亚那", Timezone: "America/Guyana", Lang: "en-GY"},
	"SR": {Label: "苏里南", Timezone: "America/Paramaribo", Lang: "nl-SR"},

	// 西欧与北欧
	"GB": {Label: "英国", Timezone: "Europe/London", Lang: "en-GB"},
	"IE": {Label: "爱尔兰", Timezone: "Europe/Dublin", Lang: "en-IE"},
	"FR": {Label: "法国", Timezone: "Europe/Paris", Lang: "fr-FR"},
	"DE": {Label: "德国", Timezone: "Europe/Berlin", Lang: "de-DE"},
	"NL": {Label: "荷兰", Timezone: "Europe/Amsterdam", Lang: "nl-NL"},
	"BE": {Label: "比利时", Timezone: "Europe/Brussels", Lang: "nl-BE"},
	"LU": {Label: "卢森堡", Timezone: "Europe/Luxembourg", Lang: "fr-LU"},
	"CH": {Label: "瑞士", Timezone: "Europe/Zurich", Lang: "de-CH"},
	"AT": {Label: "奥地利", Timezone: "Europe/Vienna", Lang: "de-AT"},
	"LI": {Label: "列支敦士登", Timezone: "Europe/Vaduz", Lang: "de-LI"},
	"MC": {Label: "摩纳哥", Timezone: "Europe/Monaco", Lang: "fr-MC"},
	"SE": {Label: "瑞典", Timezone: "Europe/Stockholm", Lang: "sv-SE"},
	"NO": {Label: "挪威", Timezone: "Europe/Oslo", Lang: "nb-NO"},
	"DK": {Label: "丹麦", Timezone: "Europe/Copenhagen", Lang: "da-DK"},
	"FI": {Label: "芬兰", Timezone: "Europe/Helsinki", Lang: "fi-FI"},
	"IS": {Label: "冰岛", Timezone: "Atlantic/Reykjavik", Lang: "is-IS"},

	// 南欧
	"IT": {Label: "意大利", Timezone: "Europe/Rome", Lang: "it-IT"},
	"ES": {Label: "西班牙", Timezone: "Europe/Madrid", Lang: "es-ES"},
	"PT": {Label: "葡萄牙", Timezone: "Europe/Lisbon", Lang: "pt-PT"},
	"GR": {Label: "希腊", Timezone: "Europe/Athens", Lang: "el-GR"},
	"MT": {Label: "马耳他", Timezone: "Europe/Malta", Lang: "mt-MT"},
	"CY": {Label: "塞浦路斯", Timezone: "Asia/Nicosia", Lang: "el-CY"},
	"AD": {Label: "安道尔", Timezone: "Europe/Andorra", Lang: "ca-AD"},
	"SM": {Label: "圣马力诺", Timezone: "Europe/San_Marino", Lang: "it-SM"},
	"VA": {Label: "梵蒂冈", Timezone: "Europe/Vatican", Lang: "it-VA"},

	// 中欧、东欧与巴尔干地区
	"RU": {Label: "俄罗斯", Timezone: "Europe/Moscow", Lang: "ru-RU"},
	"UA": {Label: "乌克兰", Timezone: "Europe/Kyiv", Lang: "uk-UA"},
	"BY": {Label: "白俄罗斯", Timezone: "Europe/Minsk", Lang: "be-BY"},
	"PL": {Label: "波兰", Timezone: "Europe/Warsaw", Lang: "pl-PL"},
	"CZ": {Label: "捷克", Timezone: "Europe/Prague", Lang: "cs-CZ"},
	"SK": {Label: "斯洛伐克", Timezone: "Europe/Bratislava", Lang: "sk-SK"},
	"HU": {Label: "匈牙利", Timezone: "Europe/Budapest", Lang: "hu-HU"},
	"RO": {Label: "罗马尼亚", Timezone: "Europe/Bucharest", Lang: "ro-RO"},
	"BG": {Label: "保加利亚", Timezone: "Europe/Sofia", Lang: "bg-BG"},
	"MD": {Label: "摩尔多瓦", Timezone: "Europe/Chisinau", Lang: "ro-MD"},
	"EE": {Label: "爱沙尼亚", Timezone: "Europe/Tallinn", Lang: "et-EE"},
	"LV": {Label: "拉脱维亚", Timezone: "Europe/Riga", Lang: "lv-LV"},
	"LT": {Label: "立陶宛", Timezone: "Europe/Vilnius", Lang: "lt-LT"},
	"HR": {Label: "克罗地亚", Timezone: "Europe/Zagreb", Lang: "hr-HR"},
	"SI": {Label: "斯洛文尼亚", Timezone: "Europe/Ljubljana", Lang: "sl-SI"},
	"RS": {Label: "塞尔维亚", Timezone: "Europe/Belgrade", Lang: "sr-RS"},
	"BA": {Label: "波黑", Timezone: "Europe/Sarajevo", Lang: "bs-BA"},
	"ME": {Label: "黑山", Timezone: "Europe/Podgorica", Lang: "sr-ME"},
	"MK": {Label: "北马其顿", Timezone: "Europe/Skopje", Lang: "mk-MK"},
	"AL": {Label: "阿尔巴尼亚", Timezone: "Europe/Tirane", Lang: "sq-AL"},
	"XK": {Label: "科索沃", Timezone: "Europe/Belgrade", Lang: "sq-XK"},

	// 大洋洲
	"AU": {Label: "澳大利亚", Timezone: "Australia/Sydney", Lang: "en-AU"},
	"NZ": {Label: "新西兰", Timezone: "Pacific/Auckland", Lang: "en-NZ"},
	"FJ": {Label: "斐济", Timezone: "Pacific/Fiji", Lang: "en-FJ"},
	"PG": {Label: "巴布亚新几内亚", Timezone: "Pacific/Port_Moresby", Lang: "en-PG"},
	"GU": {Label: "关岛", Timezone: "Pacific/Guam", Lang: "en-GU"},

	// 非洲
	"ZA": {Label: "南非", Timezone: "Africa/Johannesburg", Lang: "en-ZA"},
	"EG": {Label: "埃及", Timezone: "Africa/Cairo", Lang: "ar-EG"},
	"NG": {Label: "尼日利亚", Timezone: "Africa/Lagos", Lang: "en-NG"},
	"KE": {Label: "肯尼亚", Timezone: "Africa/Nairobi", Lang: "en-KE"},
	"MA": {Label: "摩洛哥", Timezone: "Africa/Casablanca", Lang: "ar-MA"},
	"DZ": {Label: "阿尔及利亚", Timezone: "Africa/Algiers", Lang: "ar-DZ"},
	"TN": {Label: "突尼斯", Timezone: "Africa/Tunis", Lang: "ar-TN"},
	"LY": {Label: "利比亚", Timezone: "Africa/Tripoli", Lang: "ar-LY"},
	"GH": {Label: "加纳", Timezone: "Africa/Accra", Lang: "en-GH"},
	"ET": {Label: "埃塞俄比亚", Timezone: "Africa/Addis_Ababa", Lang: "am-ET"},
	"TZ": {Label: "坦桑尼亚", Timezone: "Africa/Dar_es_Salaam", Lang: "sw-TZ"},
	"UG": {Label: "乌干达", Timezone: "Africa/Kampala", Lang: "en-UG"},
	"AO": {Label: "安哥拉", Timezone: "Africa/Luanda", Lang: "pt-AO"},
	"MZ": {Label: "莫桑比克", Timezone: "Africa/Maputo", Lang: "pt-MZ"},
	"ZW": {Label: "津巴布韦", Timezone: "Africa/Harare", Lang: "en-ZW"},
	"ZM": {Label: "赞比亚", Timezone: "Africa/Lusaka", Lang: "en-ZM"},
	"BW": {Label: "博茨瓦纳", Timezone: "Africa/Gaborone", Lang: "en-BW"},
	"NA": {Label: "纳米比亚", Timezone: "Africa/Windhoek", Lang: "en-NA"},
	"SN": {Label: "塞内加尔", Timezone: "Africa/Dakar", Lang: "fr-SN"},
	"CI": {Label: "科特迪瓦", Timezone: "Africa/Abidjan", Lang: "fr-CI"},
	"CM": {Label: "喀麦隆", Timezone: "Africa/Douala", Lang: "fr-CM"},
	"CD": {Label: "刚果（金）", Timezone: "Africa/Kinshasa", Lang: "fr-CD"},
	"CG": {Label: "刚果（布）", Timezone: "Africa/Brazzaville", Lang: "fr-CG"},
	"SD": {Label: "苏丹", Timezone: "Africa/Khartoum", Lang: "ar-SD"},
	"RW": {Label: "卢旺达", Timezone: "Africa/Kigali", Lang: "rw-RW"},
	"MU": {Label: "毛里求斯", Timezone: "Indian/Mauritius", Lang: "en-MU"},
	"SC": {Label: "塞舌尔", Timezone: "Indian/Mahe", Lang: "en-SC"},
}

var cityTimezoneDefaults = map[string]string{
	// 美国主要城市
	"US|new york":      "America/New_York",
	"US|miami":         "America/New_York",
	"US|atlanta":       "America/New_York",
	"US|washington":    "America/New_York",
	"US|boston":        "America/New_York",
	"US|ashburn":       "America/New_York",
	"US|chicago":       "America/Chicago",
	"US|dallas":        "America/Chicago",
	"US|houston":       "America/Chicago",
	"US|denver":        "America/Denver",
	"US|salt lake city": "America/Denver",
	"US|phoenix":       "America/Phoenix",
	"US|los angeles":   "America/Los_Angeles",
	"US|san francisco": "America/Los_Angeles",
	"US|san jose":      "America/Los_Angeles",
	"US|seattle":       "America/Los_Angeles",
	"US|las vegas":     "America/Los_Angeles",
	"US|anchorage":     "America/Anchorage",
	"US|honolulu":      "Pacific/Honolulu",

	// 加拿大主要城市
	"CA|toronto":   "America/Toronto",
	"CA|montreal":  "America/Toronto",
	"CA|ottawa":    "America/Toronto",
	"CA|vancouver": "America/Vancouver",
	"CA|calgary":   "America/Edmonton",
	"CA|edmonton":  "America/Edmonton",
	"CA|winnipeg":  "America/Winnipeg",
	"CA|halifax":   "America/Halifax",

	// 澳大利亚主要城市
	"AU|sydney":    "Australia/Sydney",
	"AU|melbourne": "Australia/Melbourne",
	"AU|brisbane":  "Australia/Brisbane",
	"AU|perth":     "Australia/Perth",
	"AU|adelaide":  "Australia/Adelaide",

	// 俄罗斯主要城市
	"RU|moscow":           "Europe/Moscow",
	"RU|saint petersburg": "Europe/Moscow",
	"RU|st petersburg":    "Europe/Moscow",
	"RU|novosibirsk":      "Asia/Novosibirsk",
	"RU|yekaterinburg":    "Asia/Yekaterinburg",
	"RU|vladivostok":      "Asia/Vladivostok",

	// 巴西主要城市
	"BR|sao paulo":      "America/Sao_Paulo",
	"BR|rio de janeiro": "America/Sao_Paulo",
	"BR|manaus":         "America/Manaus",

	// 印尼主要城市
	"ID|jakarta":  "Asia/Jakarta",
	"ID|surabaya": "Asia/Jakarta",
	"ID|denpasar": "Asia/Makassar",
	"ID|bali":     "Asia/Makassar",
}

var countryAliases = map[string]string{
	// 东亚与东南亚
	"china": "CN", "中国": "CN", "mainland china": "CN", "people's republic of china": "CN", "prc": "CN",
	"hong kong": "HK", "香港": "HK", "中国香港": "HK", "hong kong sar": "HK",
	"macau": "MO", "macao": "MO", "澳门": "MO", "中国澳门": "MO",
	"taiwan": "TW", "台湾": "TW", "中国台湾": "TW", "taiwan, province of china": "TW",
	"japan": "JP", "日本": "JP",
	"south korea": "KR", "korea": "KR", "republic of korea": "KR", "韩国": "KR",
	"north korea": "KP", "朝鲜": "KP",
	"mongolia": "MN", "蒙古": "MN",
	"singapore": "SG", "新加坡": "SG",
	"malaysia": "MY", "马来西亚": "MY",
	"thailand": "TH", "泰国": "TH",
	"vietnam": "VN", "viet nam": "VN", "越南": "VN",
	"philippines": "PH", "菲律宾": "PH",
	"indonesia": "ID", "印度尼西亚": "ID", "印尼": "ID",
	"cambodia": "KH", "柬埔寨": "KH",
	"laos": "LA", "老挝": "LA",
	"myanmar": "MM", "burma": "MM", "缅甸": "MM",
	"brunei": "BN", "文莱": "BN",
	"timor-leste": "TL", "east timor": "TL", "东帝汶": "TL",

	// 南亚与中亚
	"india": "IN", "印度": "IN",
	"pakistan": "PK", "巴基斯坦": "PK",
	"bangladesh": "BD", "孟加拉国": "BD",
	"sri lanka": "LK", "斯里兰卡": "LK",
	"nepal": "NP", "尼泊尔": "NP",
	"bhutan": "BT", "不丹": "BT",
	"maldives": "MV", "马尔代夫": "MV",
	"afghanistan": "AF", "阿富汗": "AF",
	"kazakhstan": "KZ", "哈萨克斯坦": "KZ",
	"uzbekistan": "UZ", "乌兹别克斯坦": "UZ",
	"kyrgyzstan": "KG", "吉尔吉斯斯坦": "KG",
	"tajikistan": "TJ", "塔吉克斯坦": "TJ",
	"turkmenistan": "TM", "土库曼斯坦": "TM",

	// 中东与西亚
	"united arab emirates": "AE", "uae": "AE", "阿联酋": "AE",
	"saudi arabia": "SA", "沙特阿拉伯": "SA", "沙特": "SA",
	"turkey": "TR", "türkiye": "TR", "turkiye": "TR", "土耳其": "TR",
	"israel": "IL", "以色列": "IL",
	"qatar": "QA", "卡塔尔": "QA",
	"kuwait": "KW", "科威特": "KW",
	"oman": "OM", "阿曼": "OM",
	"bahrain": "BH", "巴林": "BH",
	"jordan": "JO", "约旦": "JO",
	"lebanon": "LB", "黎巴嫩": "LB",
	"iraq": "IQ", "伊拉克": "IQ",
	"iran": "IR", "伊朗": "IR",
	"syria": "SY", "叙利亚": "SY",
	"yemen": "YE", "也门": "YE",
	"palestine": "PS", "巴勒斯坦": "PS",
	"georgia": "GE", "格鲁吉亚": "GE",
	"armenia": "AM", "亚美尼亚": "AM",
	"azerbaijan": "AZ", "阿塞拜疆": "AZ",

	// 美洲
	"united states": "US", "united states of america": "US", "usa": "US", "美国": "US",
	"canada": "CA", "加拿大": "CA",
	"mexico": "MX", "墨西哥": "MX",
	"guatemala": "GT", "危地马拉": "GT",
	"belize": "BZ", "伯利兹": "BZ",
	"el salvador": "SV", "萨尔瓦多": "SV",
	"honduras": "HN", "洪都拉斯": "HN",
	"nicaragua": "NI", "尼加拉瓜": "NI",
	"costa rica": "CR", "哥斯达黎加": "CR",
	"panama": "PA", "巴拿马": "PA",
	"cuba": "CU", "古巴": "CU",
	"jamaica": "JM", "牙买加": "JM",
	"haiti": "HT", "海地": "HT",
	"dominican republic": "DO", "多米尼加": "DO",
	"puerto rico": "PR", "波多黎各": "PR",
	"bahamas": "BS", "巴哈马": "BS",
	"barbados": "BB", "巴巴多斯": "BB",
	"trinidad and tobago": "TT", "特立尼达和多巴哥": "TT",
	"brazil": "BR", "巴西": "BR",
	"argentina": "AR", "阿根廷": "AR",
	"chile": "CL", "智利": "CL",
	"colombia": "CO", "哥伦比亚": "CO",
	"peru": "PE", "秘鲁": "PE",
	"venezuela": "VE", "委内瑞拉": "VE",
	"ecuador": "EC", "厄瓜多尔": "EC",
	"bolivia": "BO", "玻利维亚": "BO",
	"paraguay": "PY", "巴拉圭": "PY",
	"uruguay": "UY", "乌拉圭": "UY",
	"guyana": "GY", "圭亚那": "GY",
	"suriname": "SR", "苏里南": "SR",

	// 欧洲
	"united kingdom": "GB", "uk": "GB", "great britain": "GB", "england": "GB", "英国": "GB",
	"ireland": "IE", "爱尔兰": "IE",
	"france": "FR", "法国": "FR",
	"germany": "DE", "德国": "DE",
	"netherlands": "NL", "the netherlands": "NL", "holland": "NL", "荷兰": "NL",
	"belgium": "BE", "比利时": "BE",
	"luxembourg": "LU", "卢森堡": "LU",
	"switzerland": "CH", "瑞士": "CH",
	"austria": "AT", "奥地利": "AT",
	"liechtenstein": "LI", "列支敦士登": "LI",
	"monaco": "MC", "摩纳哥": "MC",
	"sweden": "SE", "瑞典": "SE",
	"norway": "NO", "挪威": "NO",
	"denmark": "DK", "丹麦": "DK",
	"finland": "FI", "芬兰": "FI",
	"iceland": "IS", "冰岛": "IS",
	"italy": "IT", "意大利": "IT",
	"spain": "ES", "西班牙": "ES",
	"portugal": "PT", "葡萄牙": "PT",
	"greece": "GR", "希腊": "GR",
	"malta": "MT", "马耳他": "MT",
	"cyprus": "CY", "塞浦路斯": "CY",
	"andorra": "AD", "安道尔": "AD",
	"san marino": "SM", "圣马力诺": "SM",
	"vatican city": "VA", "vatican": "VA", "梵蒂冈": "VA",
	"russia": "RU", "russian federation": "RU", "俄罗斯": "RU",
	"ukraine": "UA", "乌克兰": "UA",
	"belarus": "BY", "白俄罗斯": "BY",
	"poland": "PL", "波兰": "PL",
	"czechia": "CZ", "czech republic": "CZ", "捷克": "CZ",
	"slovakia": "SK", "斯洛伐克": "SK",
	"hungary": "HU", "匈牙利": "HU",
	"romania": "RO", "罗马尼亚": "RO",
	"bulgaria": "BG", "保加利亚": "BG",
	"moldova": "MD", "摩尔多瓦": "MD",
	"estonia": "EE", "爱沙尼亚": "EE",
	"latvia": "LV", "拉脱维亚": "LV",
	"lithuania": "LT", "立陶宛": "LT",
	"croatia": "HR", "克罗地亚": "HR",
	"slovenia": "SI", "斯洛文尼亚": "SI",
	"serbia": "RS", "塞尔维亚": "RS",
	"bosnia and herzegovina": "BA", "bosnia": "BA", "波黑": "BA",
	"montenegro": "ME", "黑山": "ME",
	"north macedonia": "MK", "macedonia": "MK", "北马其顿": "MK",
	"albania": "AL", "阿尔巴尼亚": "AL",
	"kosovo": "XK", "科索沃": "XK",

	// 大洋洲
	"australia": "AU", "澳大利亚": "AU", "澳洲": "AU",
	"new zealand": "NZ", "新西兰": "NZ",
	"fiji": "FJ", "斐济": "FJ",
	"papua new guinea": "PG", "巴布亚新几内亚": "PG",
	"guam": "GU", "关岛": "GU",

	// 非洲
	"south africa": "ZA", "南非": "ZA",
	"egypt": "EG", "埃及": "EG",
	"nigeria": "NG", "尼日利亚": "NG",
	"kenya": "KE", "肯尼亚": "KE",
	"morocco": "MA", "摩洛哥": "MA",
	"algeria": "DZ", "阿尔及利亚": "DZ",
	"tunisia": "TN", "突尼斯": "TN",
	"libya": "LY", "利比亚": "LY",
	"ghana": "GH", "加纳": "GH",
	"ethiopia": "ET", "埃塞俄比亚": "ET",
	"tanzania": "TZ", "坦桑尼亚": "TZ",
	"uganda": "UG", "乌干达": "UG",
	"angola": "AO", "安哥拉": "AO",
	"mozambique": "MZ", "莫桑比克": "MZ",
	"zimbabwe": "ZW", "津巴布韦": "ZW",
	"zambia": "ZM", "赞比亚": "ZM",
	"botswana": "BW", "博茨瓦纳": "BW",
	"namibia": "NA", "纳米比亚": "NA",
	"senegal": "SN", "塞内加尔": "SN",
	"ivory coast": "CI", "côte d'ivoire": "CI", "cote d'ivoire": "CI", "科特迪瓦": "CI",
	"cameroon": "CM", "喀麦隆": "CM",
	"democratic republic of the congo": "CD", "dr congo": "CD", "刚果（金）": "CD", "刚果金": "CD",
	"republic of the congo": "CG", "congo": "CG", "刚果（布）": "CG", "刚果布": "CG",
	"sudan": "SD", "苏丹": "SD",
	"rwanda": "RW", "卢旺达": "RW",
	"mauritius": "MU", "毛里求斯": "MU",
	"seychelles": "SC", "塞舌尔": "SC",
}

func (a *App) BrowserProxyResolveLocation(proxyId string) ProxyLocationResolveResult {
	proxyId = strings.TrimSpace(proxyId)
	resolvedAt := time.Now().Format(time.RFC3339)
	if proxyId == "" || strings.EqualFold(proxyId, "__direct__") {
		return ProxyLocationResolveResult{ProxyId: proxyId, Ok: false, Auto: false, Source: "manual", Error: "直连或未选择代理，请手动选择定位", ResolvedAt: resolvedAt}
	}

	if cached, ok := a.cachedProxyIPHealthResult(proxyId); ok && cached.Ok {
		return buildProxyLocationResolveResult(proxyId, cached, "cache", resolvedAt)
	}

	health := a.BrowserProxyCheckIPHealth(proxyId)
	if !health.Ok {
		return ProxyLocationResolveResult{ProxyId: proxyId, Ok: false, Auto: false, Source: health.Source, Error: health.Error, Health: &health, ResolvedAt: resolvedAt}
	}
	return buildProxyLocationResolveResult(proxyId, health, "ip_health", resolvedAt)
}

func (a *App) cachedProxyIPHealthResult(proxyId string) (ProxyIPHealthResult, bool) {
	if a == nil || a.browserMgr == nil || a.browserMgr.ProxyDAO == nil {
		return ProxyIPHealthResult{}, false
	}
	proxies, err := a.browserMgr.ProxyDAO.List()
	if err != nil {
		return ProxyIPHealthResult{}, false
	}
	for _, item := range proxies {
		if !strings.EqualFold(strings.TrimSpace(item.ProxyId), proxyId) || strings.TrimSpace(item.LastIPHealthJSON) == "" {
			continue
		}
		var result ProxyIPHealthResult
		if err := json.Unmarshal([]byte(item.LastIPHealthJSON), &result); err == nil && result.ProxyId != "" {
			return result, true
		}
	}
	return ProxyIPHealthResult{}, false
}

func buildProxyLocationResolveResult(proxyId string, health ProxyIPHealthResult, source string, resolvedAt string) ProxyLocationResolveResult {
	countryCode := resolveProxyLocationCountryCode(health)
	option := resolveProxyLocationOption(countryCode, health.Country, health.City)
	ok := health.Ok && option.Timezone != "" && option.Lang != ""
	result := ProxyLocationResolveResult{
		ProxyId:    proxyId,
		Ok:         ok,
		Auto:       ok,
		Source:     source,
		IP:         health.IP,
		Country:    health.Country,
		Region:     health.Region,
		City:       health.City,
		Timezone:   option.Timezone,
		Lang:       option.Lang,
		Health:     &health,
		ResolvedAt: resolvedAt,
	}
	if !ok {
		result.Error = fmt.Sprintf("无法根据地区自动匹配定位：%s %s", strings.TrimSpace(health.Country), strings.TrimSpace(health.City))
		result.Alternates = defaultProxyLocationOptions()
	}
	return result
}

func resolveProxyLocationOption(countryCode string, country string, city string) ProxyLocationOption {
	countryCode = normalizeCountryCode(countryCode)
	if countryCode == "" {
		countryCode = normalizeCountryCode(country)
	}
	option := countryLocaleDefaults[countryCode]
	if option.Timezone == "" {
		return ProxyLocationOption{}
	}
	cityKey := countryCode + "|" + strings.ToLower(strings.TrimSpace(city))
	if timezone := cityTimezoneDefaults[cityKey]; timezone != "" {
		option.Timezone = timezone
	}
	return option
}

func resolveProxyLocationCountryCode(health ProxyIPHealthResult) string {
	if health.RawData != nil {
		for _, key := range []string{"countryCode", "country_code", "countryISO", "country_iso_code", "cc"} {
			if code := normalizeCountryCode(mapString(health.RawData, key)); code != "" {
				return code
			}
		}
	}
	return normalizeCountryCode(health.Country)
}

func normalizeCountryCode(country string) string {
	value := strings.TrimSpace(country)
	if value == "" {
		return ""
	}
	lower := strings.ToLower(value)
	if code, ok := countryAliases[lower]; ok {
		return code
	}
	upper := strings.ToUpper(value)
	if len(upper) == 2 {
		// UK 属于非标准 ISO 码，统一映射到 GB
		if upper == "UK" {
			return "GB"
		}
		return upper
	}
	return upper
}

func defaultProxyLocationOptions() []ProxyLocationOption {
	return []ProxyLocationOption{
		countryLocaleDefaults["US"],
		countryLocaleDefaults["GB"],
		countryLocaleDefaults["JP"],
		countryLocaleDefaults["SG"],
		countryLocaleDefaults["CN"],
	}
}
