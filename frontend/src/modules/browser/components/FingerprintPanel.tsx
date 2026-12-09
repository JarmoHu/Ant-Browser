import { useEffect, useState, type ReactNode } from 'react'
import { ChevronDown, ChevronUp, HelpCircle, RefreshCw } from 'lucide-react'
import { Button, ConfirmModal, FormItem, Input, Modal, Select, Switch, Textarea } from '../../../shared/components'
import {
  type FingerprintConfig,
  FINGERPRINT_PRESETS,
  PRESET_RESOLUTIONS,
  buildAcceptLanguage,
  buildFingerprintConfigFromPersona,
  deserialize,
  getSystemTimezone,
  randomFingerprintSeed,
  serialize,
  validateFingerprintArgs,
} from '../utils/fingerprintSerializer'
import { FINGERPRINT_CAPABILITIES, FINGERPRINT_PERSONAS, capabilityModeLabel } from '../utils/fingerprintCapabilities'

interface FingerprintPanelProps {
  value: string[]
  onChange: (args: string[]) => void
}

const BRAND_OPTIONS = [
  { value: '', label: '不设置' },
  { value: 'Chrome', label: 'Chrome' },
  { value: 'Edge', label: 'Edge' },
  { value: 'Opera', label: 'Opera' },
  { value: 'Vivaldi', label: 'Vivaldi' },
]

const PLATFORM_OPTIONS = [
  { value: '', label: '不设置' },
  { value: 'windows', label: 'Windows' },
  { value: 'macos', label: 'macOS' },
  { value: 'linux', label: 'Linux' },
]

const LANG_OPTIONS = [
  { value: '', label: '不设置' },
  // 东亚与东南亚
  { value: 'zh-CN', label: '简体中文 - 中国 (zh-CN)' },
  { value: 'zh-HK', label: '繁體中文 - 中国香港 (zh-HK)' },
  { value: 'zh-MO', label: '繁體中文 - 中国澳门 (zh-MO)' },
  { value: 'zh-TW', label: '繁體中文 - 中国台湾 (zh-TW)' },
  { value: 'ja-JP', label: '日本語 - 日本 (ja-JP)' },
  { value: 'ko-KR', label: '한국어 - 韩国 (ko-KR)' },
  { value: 'ko-KP', label: '조선말 - 朝鲜 (ko-KP)' },
  { value: 'mn-MN', label: 'Монгол - 蒙古 (mn-MN)' },
  { value: 'en-SG', label: 'English - 新加坡 (en-SG)' },
  { value: 'ms-MY', label: 'Bahasa Melayu - 马来西亚 (ms-MY)' },
  { value: 'th-TH', label: 'ไทย - 泰国 (th-TH)' },
  { value: 'vi-VN', label: 'Tiếng Việt - 越南 (vi-VN)' },
  { value: 'en-PH', label: 'English - 菲律宾 (en-PH)' },
  { value: 'id-ID', label: 'Bahasa Indonesia - 印度尼西亚 (id-ID)' },
  { value: 'km-KH', label: 'ខ្មែរ - 柬埔寨 (km-KH)' },
  { value: 'lo-LA', label: 'ລາວ - 老挝 (lo-LA)' },
  { value: 'my-MM', label: 'မြန်မာ - 缅甸 (my-MM)' },
  { value: 'ms-BN', label: 'Bahasa Melayu - 文莱 (ms-BN)' },
  { value: 'pt-TL', label: 'Português - 东帝汶 (pt-TL)' },

  // 南亚与中亚
  { value: 'en-IN', label: 'English - 印度 (en-IN)' },
  { value: 'ur-PK', label: 'اردو - 巴基斯坦 (ur-PK)' },
  { value: 'bn-BD', label: 'বাংলা - 孟加拉国 (bn-BD)' },
  { value: 'si-LK', label: 'සිංහල - 斯里兰卡 (si-LK)' },
  { value: 'ne-NP', label: 'नेपाली - 尼泊尔 (ne-NP)' },
  { value: 'dz-BT', label: 'རྫོང་ཁ - 不丹 (dz-BT)' },
  { value: 'dv-MV', label: 'ދިވެހި - 马尔代夫 (dv-MV)' },
  { value: 'fa-AF', label: 'دری - 阿富汗 (fa-AF)' },
  { value: 'kk-KZ', label: 'Қазақ - 哈萨克斯坦 (kk-KZ)' },
  { value: 'uz-UZ', label: 'Oʻzbek - 乌兹别克斯坦 (uz-UZ)' },
  { value: 'ky-KG', label: 'Кыргызча - 吉尔吉斯斯坦 (ky-KG)' },
  { value: 'tg-TJ', label: 'Тоҷикӣ - 塔吉克斯坦 (tg-TJ)' },
  { value: 'tk-TM', label: 'Türkmen - 土库曼斯坦 (tk-TM)' },

  // 中东与西亚
  { value: 'ar-AE', label: 'العربية - 阿联酋 (ar-AE)' },
  { value: 'ar-SA', label: 'العربية - 沙特阿拉伯 (ar-SA)' },
  { value: 'tr-TR', label: 'Türkçe - 土耳其 (tr-TR)' },
  { value: 'he-IL', label: 'עברית - 以色列 (he-IL)' },
  { value: 'ar-QA', label: 'العربية - 卡塔尔 (ar-QA)' },
  { value: 'ar-KW', label: 'العربية - 科威特 (ar-KW)' },
  { value: 'ar-OM', label: 'العربية - 阿曼 (ar-OM)' },
  { value: 'ar-BH', label: 'العربية - 巴林 (ar-BH)' },
  { value: 'ar-JO', label: 'العربية - 约旦 (ar-JO)' },
  { value: 'ar-LB', label: 'العربية - 黎巴嫩 (ar-LB)' },
  { value: 'ar-IQ', label: 'العربية - 伊拉克 (ar-IQ)' },
  { value: 'fa-IR', label: 'فارسی - 伊朗 (fa-IR)' },
  { value: 'ar-SY', label: 'العربية - 叙利亚 (ar-SY)' },
  { value: 'ar-YE', label: 'العربية - 也门 (ar-YE)' },
  { value: 'ar-PS', label: 'العربية - 巴勒斯坦 (ar-PS)' },
  { value: 'ka-GE', label: 'ქართული - 格鲁吉亚 (ka-GE)' },
  { value: 'hy-AM', label: 'Հայերեն - 亚美尼亚 (hy-AM)' },
  { value: 'az-AZ', label: 'Azərbaycan - 阿塞拜疆 (az-AZ)' },

  // 北美、中美与加勒比
  { value: 'en-US', label: 'English - 美国 (en-US)' },
  { value: 'en-CA', label: 'English - 加拿大 (en-CA)' },
  { value: 'es-MX', label: 'Español - 墨西哥 (es-MX)' },
  { value: 'es-GT', label: 'Español - 危地马拉 (es-GT)' },
  { value: 'en-BZ', label: 'English - 伯利兹 (en-BZ)' },
  { value: 'es-SV', label: 'Español - 萨尔瓦多 (es-SV)' },
  { value: 'es-HN', label: 'Español - 洪都拉斯 (es-HN)' },
  { value: 'es-NI', label: 'Español - 尼加拉瓜 (es-NI)' },
  { value: 'es-CR', label: 'Español - 哥斯达黎加 (es-CR)' },
  { value: 'es-PA', label: 'Español - 巴拿马 (es-PA)' },
  { value: 'es-CU', label: 'Español - 古巴 (es-CU)' },
  { value: 'en-JM', label: 'English - 牙买加 (en-JM)' },
  { value: 'fr-HT', label: 'Français - 海地 (fr-HT)' },
  { value: 'es-DO', label: 'Español - 多米尼加 (es-DO)' },
  { value: 'es-PR', label: 'Español - 波多黎各 (es-PR)' },
  { value: 'en-BS', label: 'English - 巴哈马 (en-BS)' },
  { value: 'en-BB', label: 'English - 巴巴多斯 (en-BB)' },
  { value: 'en-TT', label: 'English - 特立尼达和多巴哥 (en-TT)' },

  // 南美洲
  { value: 'pt-BR', label: 'Português - 巴西 (pt-BR)' },
  { value: 'es-AR', label: 'Español - 阿根廷 (es-AR)' },
  { value: 'es-CL', label: 'Español - 智利 (es-CL)' },
  { value: 'es-CO', label: 'Español - 哥伦比亚 (es-CO)' },
  { value: 'es-PE', label: 'Español - 秘鲁 (es-PE)' },
  { value: 'es-VE', label: 'Español - 委内瑞拉 (es-VE)' },
  { value: 'es-EC', label: 'Español - 厄瓜多尔 (es-EC)' },
  { value: 'es-BO', label: 'Español - 玻利维亚 (es-BO)' },
  { value: 'es-PY', label: 'Español - 巴拉圭 (es-PY)' },
  { value: 'es-UY', label: 'Español - 乌拉圭 (es-UY)' },
  { value: 'en-GY', label: 'English - 圭亚那 (en-GY)' },
  { value: 'nl-SR', label: 'Nederlands - 苏里南 (nl-SR)' },

  // 欧洲
  { value: 'en-GB', label: 'English - 英国 (en-GB)' },
  { value: 'en-IE', label: 'English - 爱尔兰 (en-IE)' },
  { value: 'fr-FR', label: 'Français - 法国 (fr-FR)' },
  { value: 'de-DE', label: 'Deutsch - 德国 (de-DE)' },
  { value: 'nl-NL', label: 'Nederlands - 荷兰 (nl-NL)' },
  { value: 'nl-BE', label: 'Nederlands - 比利时 (nl-BE)' },
  { value: 'fr-LU', label: 'Français - 卢森堡 (fr-LU)' },
  { value: 'de-CH', label: 'Deutsch - 瑞士 (de-CH)' },
  { value: 'de-AT', label: 'Deutsch - 奥地利 (de-AT)' },
  { value: 'de-LI', label: 'Deutsch - 列支敦士登 (de-LI)' },
  { value: 'fr-MC', label: 'Français - 摩纳哥 (fr-MC)' },
  { value: 'sv-SE', label: 'Svenska - 瑞典 (sv-SE)' },
  { value: 'nb-NO', label: 'Norsk - 挪威 (nb-NO)' },
  { value: 'da-DK', label: 'Dansk - 丹麦 (da-DK)' },
  { value: 'fi-FI', label: 'Suomi - 芬兰 (fi-FI)' },
  { value: 'is-IS', label: 'Íslenska - 冰岛 (is-IS)' },
  { value: 'it-IT', label: 'Italiano - 意大利 (it-IT)' },
  { value: 'es-ES', label: 'Español - 西班牙 (es-ES)' },
  { value: 'pt-PT', label: 'Português - 葡萄牙 (pt-PT)' },
  { value: 'el-GR', label: 'Ελληνικά - 希腊 (el-GR)' },
  { value: 'mt-MT', label: 'Malti - 马耳他 (mt-MT)' },
  { value: 'el-CY', label: 'Ελληνικά - 塞浦路斯 (el-CY)' },
  { value: 'ca-AD', label: 'Català - 安道尔 (ca-AD)' },
  { value: 'it-SM', label: 'Italiano - 圣马力诺 (it-SM)' },
  { value: 'it-VA', label: 'Italiano - 梵蒂冈 (it-VA)' },
  { value: 'ru-RU', label: 'Русский - 俄罗斯 (ru-RU)' },
  { value: 'uk-UA', label: 'Українська - 乌克兰 (uk-UA)' },
  { value: 'be-BY', label: 'Беларуская - 白俄罗斯 (be-BY)' },
  { value: 'pl-PL', label: 'Polski - 波兰 (pl-PL)' },
  { value: 'cs-CZ', label: 'Čeština - 捷克 (cs-CZ)' },
  { value: 'sk-SK', label: 'Slovenčina - 斯洛伐克 (sk-SK)' },
  { value: 'hu-HU', label: 'Magyar - 匈牙利 (hu-HU)' },
  { value: 'ro-RO', label: 'Română - 罗马尼亚 (ro-RO)' },
  { value: 'bg-BG', label: 'Български - 保加利亚 (bg-BG)' },
  { value: 'ro-MD', label: 'Română - 摩尔多瓦 (ro-MD)' },
  { value: 'et-EE', label: 'Eesti - 爱沙尼亚 (et-EE)' },
  { value: 'lv-LV', label: 'Latviešu - 拉脱维亚 (lv-LV)' },
  { value: 'lt-LT', label: 'Lietuvių - 立陶宛 (lt-LT)' },
  { value: 'hr-HR', label: 'Hrvatski - 克罗地亚 (hr-HR)' },
  { value: 'sl-SI', label: 'Slovenščina - 斯洛文尼亚 (sl-SI)' },
  { value: 'sr-RS', label: 'Српски - 塞尔维亚 (sr-RS)' },
  { value: 'bs-BA', label: 'Bosanski - 波黑 (bs-BA)' },
  { value: 'sr-ME', label: 'Crnogorski - 黑山 (sr-ME)' },
  { value: 'mk-MK', label: 'Македонски - 北马其顿 (mk-MK)' },
  { value: 'sq-AL', label: 'Shqip - 阿尔巴尼亚 (sq-AL)' },
  { value: 'sq-XK', label: 'Shqip - 科索沃 (sq-XK)' },

  // 大洋洲
  { value: 'en-AU', label: 'English - 澳大利亚 (en-AU)' },
  { value: 'en-NZ', label: 'English - 新西兰 (en-NZ)' },
  { value: 'en-FJ', label: 'English - 斐济 (en-FJ)' },
  { value: 'en-PG', label: 'English - 巴布亚新几内亚 (en-PG)' },
  { value: 'en-GU', label: 'English - 关岛 (en-GU)' },

  // 非洲
  { value: 'en-ZA', label: 'English - 南非 (en-ZA)' },
  { value: 'ar-EG', label: 'العربية - 埃及 (ar-EG)' },
  { value: 'en-NG', label: 'English - 尼日利亚 (en-NG)' },
  { value: 'en-KE', label: 'English - 肯尼亚 (en-KE)' },
  { value: 'ar-MA', label: 'العربية - 摩洛哥 (ar-MA)' },
  { value: 'ar-DZ', label: 'العربية - 阿尔及利亚 (ar-DZ)' },
  { value: 'ar-TN', label: 'العربية - 突尼斯 (ar-TN)' },
  { value: 'ar-LY', label: 'العربية - 利比亚 (ar-LY)' },
  { value: 'en-GH', label: 'English - 加纳 (en-GH)' },
  { value: 'am-ET', label: 'አማርኛ - 埃塞俄比亚 (am-ET)' },
  { value: 'sw-TZ', label: 'Kiswahili - 坦桑尼亚 (sw-TZ)' },
  { value: 'en-UG', label: 'English - 乌干达 (en-UG)' },
  { value: 'pt-AO', label: 'Português - 安哥拉 (pt-AO)' },
  { value: 'pt-MZ', label: 'Português - 莫桑比克 (pt-MZ)' },
  { value: 'en-ZW', label: 'English - 津巴布韦 (en-ZW)' },
  { value: 'en-ZM', label: 'English - 赞比亚 (en-ZM)' },
  { value: 'en-BW', label: 'English - 博茨瓦纳 (en-BW)' },
  { value: 'en-NA', label: 'English - 纳米比亚 (en-NA)' },
  { value: 'fr-SN', label: 'Français - 塞内加尔 (fr-SN)' },
  { value: 'fr-CI', label: 'Français - 科特迪瓦 (fr-CI)' },
  { value: 'fr-CM', label: 'Français - 喀麦隆 (fr-CM)' },
  { value: 'fr-CD', label: 'Français - 刚果（金） (fr-CD)' },
  { value: 'fr-CG', label: 'Français - 刚果（布） (fr-CG)' },
  { value: 'ar-SD', label: 'العربية - 苏丹 (ar-SD)' },
  { value: 'rw-RW', label: 'Kinyarwanda - 卢旺达 (rw-RW)' },
  { value: 'en-MU', label: 'English - 毛里求斯 (en-MU)' },
  { value: 'en-SC', label: 'English - 塞舌尔 (en-SC)' },
]

const BRAND_VERSION_OPTIONS = [
  { value: '144.0.7559.132', label: '144.0.7559.132' },
  { value: '143.0.7499.10', label: '143.0.7499.10' },
  { value: '148.0.7778.215', label: '148.0.7778.215' },
]

const PLATFORM_VERSION_OPTIONS = [
  { value: '10.0.0', label: 'Windows 10 / 10.0.0' },
  { value: '15.2.0', label: 'macOS 15.2 / 15.2.0' },
]

const ACCEPT_LANG_OPTIONS = Array.from(
  new Set(LANG_OPTIONS.filter(option => option.value).map(option => buildAcceptLanguage(option.value))),
).map(value => ({ value, label: value }))

const TIMEZONE_OPTIONS = [
  { value: '', label: '不设置' },
  { value: 'system', label: '跟随系统时区' },

  // 东亚与东南亚
  { value: 'Asia/Shanghai', label: 'Asia/Shanghai - 中国 (UTC+8)' },
  { value: 'Asia/Hong_Kong', label: 'Asia/Hong_Kong - 中国香港 (UTC+8)' },
  { value: 'Asia/Macau', label: 'Asia/Macau - 中国澳门 (UTC+8)' },
  { value: 'Asia/Taipei', label: 'Asia/Taipei - 中国台湾 (UTC+8)' },
  { value: 'Asia/Tokyo', label: 'Asia/Tokyo - 日本 (UTC+9)' },
  { value: 'Asia/Seoul', label: 'Asia/Seoul - 韩国 (UTC+9)' },
  { value: 'Asia/Pyongyang', label: 'Asia/Pyongyang - 朝鲜 (UTC+9)' },
  { value: 'Asia/Ulaanbaatar', label: 'Asia/Ulaanbaatar - 蒙古 (UTC+8)' },
  { value: 'Asia/Singapore', label: 'Asia/Singapore - 新加坡 (UTC+8)' },
  { value: 'Asia/Kuala_Lumpur', label: 'Asia/Kuala_Lumpur - 马来西亚 (UTC+8)' },
  { value: 'Asia/Bangkok', label: 'Asia/Bangkok - 泰国 (UTC+7)' },
  { value: 'Asia/Ho_Chi_Minh', label: 'Asia/Ho_Chi_Minh - 越南 (UTC+7)' },
  { value: 'Asia/Manila', label: 'Asia/Manila - 菲律宾 (UTC+8)' },
  { value: 'Asia/Jakarta', label: 'Asia/Jakarta - 印度尼西亚/雅加达 (UTC+7)' },
  { value: 'Asia/Makassar', label: 'Asia/Makassar - 印度尼西亚/巴厘岛 (UTC+8)' },
  { value: 'Asia/Phnom_Penh', label: 'Asia/Phnom_Penh - 柬埔寨 (UTC+7)' },
  { value: 'Asia/Vientiane', label: 'Asia/Vientiane - 老挝 (UTC+7)' },
  { value: 'Asia/Yangon', label: 'Asia/Yangon - 缅甸 (UTC+6:30)' },
  { value: 'Asia/Brunei', label: 'Asia/Brunei - 文莱 (UTC+8)' },
  { value: 'Asia/Dili', label: 'Asia/Dili - 东帝汶 (UTC+9)' },

  // 南亚与中亚
  { value: 'Asia/Kolkata', label: 'Asia/Kolkata - 印度 (UTC+5:30)' },
  { value: 'Asia/Karachi', label: 'Asia/Karachi - 巴基斯坦 (UTC+5)' },
  { value: 'Asia/Dhaka', label: 'Asia/Dhaka - 孟加拉国 (UTC+6)' },
  { value: 'Asia/Colombo', label: 'Asia/Colombo - 斯里兰卡 (UTC+5:30)' },
  { value: 'Asia/Kathmandu', label: 'Asia/Kathmandu - 尼泊尔 (UTC+5:45)' },
  { value: 'Asia/Thimphu', label: 'Asia/Thimphu - 不丹 (UTC+6)' },
  { value: 'Indian/Maldives', label: 'Indian/Maldives - 马尔代夫 (UTC+5)' },
  { value: 'Asia/Kabul', label: 'Asia/Kabul - 阿富汗 (UTC+4:30)' },
  { value: 'Asia/Almaty', label: 'Asia/Almaty - 哈萨克斯坦 (UTC+5)' },
  { value: 'Asia/Tashkent', label: 'Asia/Tashkent - 乌兹别克斯坦 (UTC+5)' },
  { value: 'Asia/Bishkek', label: 'Asia/Bishkek - 吉尔吉斯斯坦 (UTC+6)' },
  { value: 'Asia/Dushanbe', label: 'Asia/Dushanbe - 塔吉克斯坦 (UTC+5)' },
  { value: 'Asia/Ashgabat', label: 'Asia/Ashgabat - 土库曼斯坦 (UTC+5)' },

  // 中东与西亚
  { value: 'Asia/Dubai', label: 'Asia/Dubai - 阿联酋 (UTC+4)' },
  { value: 'Asia/Riyadh', label: 'Asia/Riyadh - 沙特阿拉伯 (UTC+3)' },
  { value: 'Europe/Istanbul', label: 'Europe/Istanbul - 土耳其 (UTC+3)' },
  { value: 'Asia/Jerusalem', label: 'Asia/Jerusalem - 以色列 (UTC+2)' },
  { value: 'Asia/Qatar', label: 'Asia/Qatar - 卡塔尔 (UTC+3)' },
  { value: 'Asia/Kuwait', label: 'Asia/Kuwait - 科威特 (UTC+3)' },
  { value: 'Asia/Muscat', label: 'Asia/Muscat - 阿曼 (UTC+4)' },
  { value: 'Asia/Bahrain', label: 'Asia/Bahrain - 巴林 (UTC+3)' },
  { value: 'Asia/Amman', label: 'Asia/Amman - 约旦 (UTC+3)' },
  { value: 'Asia/Beirut', label: 'Asia/Beirut - 黎巴嫩 (UTC+2)' },
  { value: 'Asia/Baghdad', label: 'Asia/Baghdad - 伊拉克 (UTC+3)' },
  { value: 'Asia/Tehran', label: 'Asia/Tehran - 伊朗 (UTC+3:30)' },
  { value: 'Asia/Damascus', label: 'Asia/Damascus - 叙利亚 (UTC+3)' },
  { value: 'Asia/Aden', label: 'Asia/Aden - 也门 (UTC+3)' },
  { value: 'Asia/Gaza', label: 'Asia/Gaza - 巴勒斯坦 (UTC+2)' },
  { value: 'Asia/Tbilisi', label: 'Asia/Tbilisi - 格鲁吉亚 (UTC+4)' },
  { value: 'Asia/Yerevan', label: 'Asia/Yerevan - 亚美尼亚 (UTC+4)' },
  { value: 'Asia/Baku', label: 'Asia/Baku - 阿塞拜疆 (UTC+4)' },

  // 北美、中美与加勒比
  { value: 'America/New_York', label: 'America/New_York - 美国东部 (UTC-5)' },
  { value: 'America/Chicago', label: 'America/Chicago - 美国中部 (UTC-6)' },
  { value: 'America/Denver', label: 'America/Denver - 美国山地 (UTC-7)' },
  { value: 'America/Phoenix', label: 'America/Phoenix - 美国凤凰城 (UTC-7)' },
  { value: 'America/Los_Angeles', label: 'America/Los_Angeles - 美国太平洋 (UTC-8)' },
  { value: 'America/Anchorage', label: 'America/Anchorage - 美国阿拉斯加 (UTC-9)' },
  { value: 'Pacific/Honolulu', label: 'Pacific/Honolulu - 美国夏威夷 (UTC-10)' },
  { value: 'America/Toronto', label: 'America/Toronto - 加拿大/多伦多 (UTC-5)' },
  { value: 'America/Vancouver', label: 'America/Vancouver - 加拿大/温哥华 (UTC-8)' },
  { value: 'America/Edmonton', label: 'America/Edmonton - 加拿大/卡尔加里 (UTC-7)' },
  { value: 'America/Winnipeg', label: 'America/Winnipeg - 加拿大/温尼伯 (UTC-6)' },
  { value: 'America/Halifax', label: 'America/Halifax - 加拿大/哈利法克斯 (UTC-4)' },
  { value: 'America/Mexico_City', label: 'America/Mexico_City - 墨西哥 (UTC-6)' },
  { value: 'America/Guatemala', label: 'America/Guatemala - 危地马拉 (UTC-6)' },
  { value: 'America/Belize', label: 'America/Belize - 伯利兹 (UTC-6)' },
  { value: 'America/El_Salvador', label: 'America/El_Salvador - 萨尔瓦多 (UTC-6)' },
  { value: 'America/Tegucigalpa', label: 'America/Tegucigalpa - 洪都拉斯 (UTC-6)' },
  { value: 'America/Managua', label: 'America/Managua - 尼加拉瓜 (UTC-6)' },
  { value: 'America/Costa_Rica', label: 'America/Costa_Rica - 哥斯达黎加 (UTC-6)' },
  { value: 'America/Panama', label: 'America/Panama - 巴拿马 (UTC-5)' },
  { value: 'America/Havana', label: 'America/Havana - 古巴 (UTC-5)' },
  { value: 'America/Jamaica', label: 'America/Jamaica - 牙买加 (UTC-5)' },
  { value: 'America/Port-au-Prince', label: 'America/Port-au-Prince - 海地 (UTC-5)' },
  { value: 'America/Santo_Domingo', label: 'America/Santo_Domingo - 多米尼加 (UTC-4)' },
  { value: 'America/Puerto_Rico', label: 'America/Puerto_Rico - 波多黎各 (UTC-4)' },
  { value: 'America/Nassau', label: 'America/Nassau - 巴哈马 (UTC-5)' },
  { value: 'America/Barbados', label: 'America/Barbados - 巴巴多斯 (UTC-4)' },
  { value: 'America/Port_of_Spain', label: 'America/Port_of_Spain - 特立尼达和多巴哥 (UTC-4)' },

  // 南美洲
  { value: 'America/Sao_Paulo', label: 'America/Sao_Paulo - 巴西/圣保罗 (UTC-3)' },
  { value: 'America/Manaus', label: 'America/Manaus - 巴西/马瑙斯 (UTC-4)' },
  { value: 'America/Argentina/Buenos_Aires', label: 'America/Argentina/Buenos_Aires - 阿根廷 (UTC-3)' },
  { value: 'America/Santiago', label: 'America/Santiago - 智利 (UTC-4)' },
  { value: 'America/Bogota', label: 'America/Bogota - 哥伦比亚 (UTC-5)' },
  { value: 'America/Lima', label: 'America/Lima - 秘鲁 (UTC-5)' },
  { value: 'America/Caracas', label: 'America/Caracas - 委内瑞拉 (UTC-4)' },
  { value: 'America/Guayaquil', label: 'America/Guayaquil - 厄瓜多尔 (UTC-5)' },
  { value: 'America/La_Paz', label: 'America/La_Paz - 玻利维亚 (UTC-4)' },
  { value: 'America/Asuncion', label: 'America/Asuncion - 巴拉圭 (UTC-4)' },
  { value: 'America/Montevideo', label: 'America/Montevideo - 乌拉圭 (UTC-3)' },
  { value: 'America/Guyana', label: 'America/Guyana - 圭亚那 (UTC-4)' },
  { value: 'America/Paramaribo', label: 'America/Paramaribo - 苏里南 (UTC-3)' },

  // 欧洲
  { value: 'Europe/London', label: 'Europe/London - 英国 (UTC+0)' },
  { value: 'Europe/Dublin', label: 'Europe/Dublin - 爱尔兰 (UTC+0)' },
  { value: 'Europe/Paris', label: 'Europe/Paris - 法国 (UTC+1)' },
  { value: 'Europe/Berlin', label: 'Europe/Berlin - 德国 (UTC+1)' },
  { value: 'Europe/Amsterdam', label: 'Europe/Amsterdam - 荷兰 (UTC+1)' },
  { value: 'Europe/Brussels', label: 'Europe/Brussels - 比利时 (UTC+1)' },
  { value: 'Europe/Luxembourg', label: 'Europe/Luxembourg - 卢森堡 (UTC+1)' },
  { value: 'Europe/Zurich', label: 'Europe/Zurich - 瑞士 (UTC+1)' },
  { value: 'Europe/Vienna', label: 'Europe/Vienna - 奥地利 (UTC+1)' },
  { value: 'Europe/Vaduz', label: 'Europe/Vaduz - 列支敦士登 (UTC+1)' },
  { value: 'Europe/Monaco', label: 'Europe/Monaco - 摩纳哥 (UTC+1)' },
  { value: 'Europe/Stockholm', label: 'Europe/Stockholm - 瑞典 (UTC+1)' },
  { value: 'Europe/Oslo', label: 'Europe/Oslo - 挪威 (UTC+1)' },
  { value: 'Europe/Copenhagen', label: 'Europe/Copenhagen - 丹麦 (UTC+1)' },
  { value: 'Europe/Helsinki', label: 'Europe/Helsinki - 芬兰 (UTC+2)' },
  { value: 'Atlantic/Reykjavik', label: 'Atlantic/Reykjavik - 冰岛 (UTC+0)' },
  { value: 'Europe/Rome', label: 'Europe/Rome - 意大利 (UTC+1)' },
  { value: 'Europe/Madrid', label: 'Europe/Madrid - 西班牙 (UTC+1)' },
  { value: 'Europe/Lisbon', label: 'Europe/Lisbon - 葡萄牙 (UTC+0)' },
  { value: 'Europe/Athens', label: 'Europe/Athens - 希腊 (UTC+2)' },
  { value: 'Europe/Malta', label: 'Europe/Malta - 马耳他 (UTC+1)' },
  { value: 'Asia/Nicosia', label: 'Asia/Nicosia - 塞浦路斯 (UTC+2)' },
  { value: 'Europe/Andorra', label: 'Europe/Andorra - 安道尔 (UTC+1)' },
  { value: 'Europe/San_Marino', label: 'Europe/San_Marino - 圣马力诺 (UTC+1)' },
  { value: 'Europe/Vatican', label: 'Europe/Vatican - 梵蒂冈 (UTC+1)' },
  { value: 'Europe/Moscow', label: 'Europe/Moscow - 俄罗斯/莫斯科 (UTC+3)' },
  { value: 'Asia/Yekaterinburg', label: 'Asia/Yekaterinburg - 俄罗斯/叶卡捷琳堡 (UTC+5)' },
  { value: 'Asia/Novosibirsk', label: 'Asia/Novosibirsk - 俄罗斯/新西伯利亚 (UTC+7)' },
  { value: 'Asia/Vladivostok', label: 'Asia/Vladivostok - 俄罗斯/海参崴 (UTC+10)' },
  { value: 'Europe/Kyiv', label: 'Europe/Kyiv - 乌克兰 (UTC+2)' },
  { value: 'Europe/Minsk', label: 'Europe/Minsk - 白俄罗斯 (UTC+3)' },
  { value: 'Europe/Warsaw', label: 'Europe/Warsaw - 波兰 (UTC+1)' },
  { value: 'Europe/Prague', label: 'Europe/Prague - 捷克 (UTC+1)' },
  { value: 'Europe/Bratislava', label: 'Europe/Bratislava - 斯洛伐克 (UTC+1)' },
  { value: 'Europe/Budapest', label: 'Europe/Budapest - 匈牙利 (UTC+1)' },
  { value: 'Europe/Bucharest', label: 'Europe/Bucharest - 罗马尼亚 (UTC+2)' },
  { value: 'Europe/Sofia', label: 'Europe/Sofia - 保加利亚 (UTC+2)' },
  { value: 'Europe/Chisinau', label: 'Europe/Chisinau - 摩尔多瓦 (UTC+2)' },
  { value: 'Europe/Tallinn', label: 'Europe/Tallinn - 爱沙尼亚 (UTC+2)' },
  { value: 'Europe/Riga', label: 'Europe/Riga - 拉脱维亚 (UTC+2)' },
  { value: 'Europe/Vilnius', label: 'Europe/Vilnius - 立陶宛 (UTC+2)' },
  { value: 'Europe/Zagreb', label: 'Europe/Zagreb - 克罗地亚 (UTC+1)' },
  { value: 'Europe/Ljubljana', label: 'Europe/Ljubljana - 斯洛文尼亚 (UTC+1)' },
  { value: 'Europe/Belgrade', label: 'Europe/Belgrade - 塞尔维亚/科索沃 (UTC+1)' },
  { value: 'Europe/Sarajevo', label: 'Europe/Sarajevo - 波黑 (UTC+1)' },
  { value: 'Europe/Podgorica', label: 'Europe/Podgorica - 黑山 (UTC+1)' },
  { value: 'Europe/Skopje', label: 'Europe/Skopje - 北马其顿 (UTC+1)' },
  { value: 'Europe/Tirane', label: 'Europe/Tirane - 阿尔巴尼亚 (UTC+1)' },

  // 大洋洲
  { value: 'Australia/Sydney', label: 'Australia/Sydney - 澳大利亚/悉尼 (UTC+10)' },
  { value: 'Australia/Melbourne', label: 'Australia/Melbourne - 澳大利亚/墨尔本 (UTC+10)' },
  { value: 'Australia/Brisbane', label: 'Australia/Brisbane - 澳大利亚/布里斯班 (UTC+10)' },
  { value: 'Australia/Adelaide', label: 'Australia/Adelaide - 澳大利亚/阿德莱德 (UTC+9:30)' },
  { value: 'Australia/Perth', label: 'Australia/Perth - 澳大利亚/珀斯 (UTC+8)' },
  { value: 'Pacific/Auckland', label: 'Pacific/Auckland - 新西兰 (UTC+12)' },
  { value: 'Pacific/Fiji', label: 'Pacific/Fiji - 斐济 (UTC+12)' },
  { value: 'Pacific/Port_Moresby', label: 'Pacific/Port_Moresby - 巴布亚新几内亚 (UTC+10)' },
  { value: 'Pacific/Guam', label: 'Pacific/Guam - 关岛 (UTC+10)' },

  // 非洲
  { value: 'Africa/Johannesburg', label: 'Africa/Johannesburg - 南非 (UTC+2)' },
  { value: 'Africa/Cairo', label: 'Africa/Cairo - 埃及 (UTC+2)' },
  { value: 'Africa/Lagos', label: 'Africa/Lagos - 尼日利亚 (UTC+1)' },
  { value: 'Africa/Nairobi', label: 'Africa/Nairobi - 肯尼亚 (UTC+3)' },
  { value: 'Africa/Casablanca', label: 'Africa/Casablanca - 摩洛哥 (UTC+1)' },
  { value: 'Africa/Algiers', label: 'Africa/Algiers - 阿尔及利亚 (UTC+1)' },
  { value: 'Africa/Tunis', label: 'Africa/Tunis - 突尼斯 (UTC+1)' },
  { value: 'Africa/Tripoli', label: 'Africa/Tripoli - 利比亚 (UTC+2)' },
  { value: 'Africa/Accra', label: 'Africa/Accra - 加纳 (UTC+0)' },
  { value: 'Africa/Addis_Ababa', label: 'Africa/Addis_Ababa - 埃塞俄比亚 (UTC+3)' },
  { value: 'Africa/Dar_es_Salaam', label: 'Africa/Dar_es_Salaam - 坦桑尼亚 (UTC+3)' },
  { value: 'Africa/Kampala', label: 'Africa/Kampala - 乌干达 (UTC+3)' },
  { value: 'Africa/Luanda', label: 'Africa/Luanda - 安哥拉 (UTC+1)' },
  { value: 'Africa/Maputo', label: 'Africa/Maputo - 莫桑比克 (UTC+2)' },
  { value: 'Africa/Harare', label: 'Africa/Harare - 津巴布韦 (UTC+2)' },
  { value: 'Africa/Lusaka', label: 'Africa/Lusaka - 赞比亚 (UTC+2)' },
  { value: 'Africa/Gaborone', label: 'Africa/Gaborone - 博茨瓦纳 (UTC+2)' },
  { value: 'Africa/Windhoek', label: 'Africa/Windhoek - 纳米比亚 (UTC+2)' },
  { value: 'Africa/Dakar', label: 'Africa/Dakar - 塞内加尔 (UTC+0)' },
  { value: 'Africa/Abidjan', label: 'Africa/Abidjan - 科特迪瓦 (UTC+0)' },
  { value: 'Africa/Douala', label: 'Africa/Douala - 喀麦隆 (UTC+1)' },
  { value: 'Africa/Kinshasa', label: 'Africa/Kinshasa - 刚果（金） (UTC+1)' },
  { value: 'Africa/Brazzaville', label: 'Africa/Brazzaville - 刚果（布） (UTC+1)' },
  { value: 'Africa/Khartoum', label: 'Africa/Khartoum - 苏丹 (UTC+2)' },
  { value: 'Africa/Kigali', label: 'Africa/Kigali - 卢旺达 (UTC+2)' },
  { value: 'Indian/Mauritius', label: 'Indian/Mauritius - 毛里求斯 (UTC+4)' },
  { value: 'Indian/Mahe', label: 'Indian/Mahe - 塞舌尔 (UTC+4)' },
]

const RESOLUTION_OPTIONS = [
  { value: '', label: '不设置' },
  ...PRESET_RESOLUTIONS.map(r => ({ value: r, label: r })),
  { value: 'custom', label: '自定义...' },
]

const HARDWARE_CONCURRENCY_OPTIONS = [
  { value: '', label: '不设置' },
  { value: '2', label: '2 核' },
  { value: '4', label: '4 核' },
  { value: '6', label: '6 核' },
  { value: '8', label: '8 核' },
  { value: '10', label: '10 核' },
  { value: '12', label: '12 核' },
  { value: '16', label: '16 核' },
]

const WEBRTC_OPTIONS = [
  { value: '', label: '不设置' },
  { value: 'disable_non_proxied_udp', label: '禁用非代理 UDP' },
  { value: 'default_public_interface_only', label: '仅公网接口' },
  { value: 'default_public_and_private_interfaces', label: '公网+私网接口' },
]

const NOISE_OPTIONS = [
  { value: '', label: '默认（使用全局默认）' },
  { value: '0', label: '显式关闭' },
  { value: '1', label: '显式开启' },
]

const SPOOFING_OPTIONS = [
  { value: 'font', label: '字体' },
  { value: 'audio', label: '音频' },
  { value: 'canvas', label: 'Canvas' },
  { value: 'clientrects', label: 'ClientRects' },
  { value: 'gpu', label: 'GPU' },
]

const PRESET_OPTIONS = [
  { value: '', label: '选择预设...' },
  ...FINGERPRINT_PRESETS.map(p => ({ value: p.id, label: p.name })),
]

const PERSONA_OPTIONS = [
  { value: '', label: '选择高级画像...' },
  ...FINGERPRINT_PERSONAS.map(item => ({ value: item.id, label: item.name })),
]

const ADVANCED_ARG_HELP_ROWS = [
  { arg: '--fingerprint=<seed>', usage: '统一指纹种子；留空时启动按实例 ID 补稳定种子', example: '--fingerprint=123456' },
  { arg: '--fingerprint-brand=<brand>', usage: '浏览器品牌；影响 UA / UA-CH 品牌口径', example: '--fingerprint-brand=Chrome' },
  { arg: '--fingerprint-brand-version=<version>', usage: '浏览器版本；完整版本优先，检测时 UA 降级按主版本口径匹配', example: '--fingerprint-brand-version=144.0.7559.132' },
  { arg: '--fingerprint-platform=<platform>', usage: '系统平台画像；支持 windows、macos、linux', example: '--fingerprint-platform=windows' },
  { arg: '--fingerprint-platform-version=<version>', usage: '系统版本；检测时按 UA / UA-CH 可见版本前缀匹配', example: '--fingerprint-platform-version=10.0.0' },
  { arg: '--lang=<locale>', usage: '主语言；同时会补默认 Accept-Language', example: '--lang=ja-JP' },
  { arg: '--accept-lang=<list>', usage: '语言列表；逗号分隔，按 navigator.languages 前缀比对', example: '--accept-lang=ja-JP,ja' },
  { arg: '--timezone=<iana>', usage: '时区；使用 IANA 时区名', example: '--timezone=Asia/Tokyo' },
  { arg: '--window-size=<w,h>', usage: '启动窗口外框尺寸；检测比对 outerWidth/outerHeight', example: '--window-size=1600,900' },
  { arg: '--fingerprint-hardware-concurrency=<n>', usage: 'CPU 核心数；1 到 128 的整数', example: '--fingerprint-hardware-concurrency=8' },
  { arg: '--disable-non-proxied-udp', usage: 'WebRTC 防泄漏；禁用非代理 UDP', example: '--disable-non-proxied-udp' },
  { arg: '--webrtc-ip-handling-policy=<policy>', usage: 'WebRTC 策略；用于更细的 IP 暴露控制', example: '--webrtc-ip-handling-policy=default_public_interface_only' },
  { arg: '--fingerprinting-canvas-image-data-noise', usage: '启用 Canvas ImageData 噪声；页面只能观察 Canvas Hash', example: '--fingerprinting-canvas-image-data-noise' },
  { arg: '--fingerprinting-client-rects-noise', usage: '启用 ClientRects 噪声；页面只能观察 ClientRects Hash', example: '--fingerprinting-client-rects-noise' },
  { arg: '--disable-spoofing=<items>', usage: '禁用指定伪装项；可选 font、audio、canvas、clientrects、gpu', example: '--disable-spoofing=font,audio' },
]

interface EditableOptionInputProps {
  value: string
  onChange: (value: string) => void
  options: { value: string; label: string }[]
  placeholder?: string
}

interface FingerprintSectionProps {
  title: string
  children: ReactNode
}

function FingerprintSection({ title, children }: FingerprintSectionProps) {
  return (
    <section className="rounded-lg border border-[var(--color-border-muted)] bg-[var(--color-bg-subtle)] p-4 shadow-[var(--shadow-xs)] space-y-4">
      <h4 className="text-xs font-medium text-[var(--color-text-muted)] uppercase tracking-wide">{title}</h4>
      {children}
    </section>
  )
}

function EditableOptionInput({ value, onChange, options, placeholder }: EditableOptionInputProps) {
  const [open, setOpen] = useState(false)

  return (
    <div className="relative">
      <Input
        value={value}
        onChange={e => onChange(e.target.value)}
        onFocus={() => setOpen(true)}
        onBlur={() => window.setTimeout(() => setOpen(false), 120)}
        placeholder={placeholder}
        className="pr-9"
      />
      <button
        type="button"
        className="absolute right-2 top-1/2 -translate-y-1/2 p-1 text-[var(--color-text-muted)] hover:text-[var(--color-text-primary)]"
        onMouseDown={e => e.preventDefault()}
        onClick={() => setOpen(current => !current)}
      >
        <ChevronDown className="h-4 w-4" />
      </button>
      {open && (
        <div className="absolute z-20 mt-1 max-h-56 w-full overflow-auto rounded-lg border border-[var(--color-border-default)] bg-[var(--color-bg-surface)] shadow-lg">
          {options.map(option => (
            <button
              key={option.value}
              type="button"
              className="block w-full px-3 py-2 text-left text-sm text-[var(--color-text-primary)] hover:bg-[var(--color-bg-hover)]"
              onMouseDown={e => e.preventDefault()}
              onClick={() => {
                onChange(option.value)
                setOpen(false)
              }}
            >
              {option.label}
            </button>
          ))}
        </div>
      )}
    </div>
  )
}

export function FingerprintPanel({ value, onChange }: FingerprintPanelProps) {
  const [config, setConfig] = useState<FingerprintConfig>(() => deserialize(value))
  const [advancedOpen, setAdvancedOpen] = useState(false)
  const [advancedHelpOpen, setAdvancedHelpOpen] = useState(false)
  const [confirmSeedOpen, setConfirmSeedOpen] = useState(false)
  const [capabilitiesOpen, setCapabilitiesOpen] = useState(false)

  useEffect(() => {
    setConfig(deserialize(value))
  }, [value.join('\n')])

  const update = (patch: Partial<FingerprintConfig>) => {
    const next = { ...config, ...patch }
    setConfig(next)
    onChange(serialize(next))
  }

  const handlePresetChange = (presetId: string) => {
    if (!presetId) return
    const preset = FINGERPRINT_PRESETS.find(p => p.id === presetId)
    if (!preset) return
    const next: FingerprintConfig = {
      ...preset.config,
      seed: randomFingerprintSeed(),
      unknownArgs: config.unknownArgs,
    }
    setConfig(next)
    onChange(serialize(next))
  }

  const handleAdvancedChange = (text: string) => {
    const args = text.split('\n').map(s => s.trim()).filter(Boolean)
    const parsed = deserialize(args)
    setConfig(parsed)
    onChange(serialize(parsed))
  }

  const handlePersonaChange = (personaId: string) => {
    if (!personaId) return
    const persona = FINGERPRINT_PERSONAS.find(item => item.id === personaId)
    if (!persona) return
    const next: FingerprintConfig = {
      ...buildFingerprintConfigFromPersona(persona),
      unknownArgs: config.unknownArgs,
    }
    setConfig(next)
    onChange(serialize(next))
  }

  const toggleDisableSpoofing = (key: string, checked: boolean) => {
    const current = config.disableSpoofing ?? []
    const next = checked ? [...current, key] : current.filter(item => item !== key)
    update({ disableSpoofing: next.length ? next : undefined })
  }

  const advancedText = serialize(config).join('\n')
  const validation = validateFingerprintArgs(value)
  const validationErrors = validation.issues.filter(issue => issue.level === 'error')

  return (
    <div className="space-y-4">
      {validationErrors.length > 0 && (
        <div className="rounded-lg border px-3 py-2 text-sm border-red-200 bg-red-50 text-red-700">
          <div className="font-medium">配置需要修正</div>
          <ul className="mt-1 space-y-1">
            {validationErrors.slice(0, 4).map((issue, index) => (
              <li key={`error-${index}`} className="text-xs">{issue.message}</li>
            ))}
            {validationErrors.length > 4 && <li className="text-xs">还有 {validationErrors.length - 4} 项错误</li>}
          </ul>
        </div>
      )}

      <div className="p-3 rounded-lg bg-[var(--color-bg-hover)] border border-[var(--color-border)] space-y-2">
        <div className="flex items-center justify-between gap-3">
          <span className="text-xs font-medium text-[var(--color-text-muted)] uppercase tracking-wide">指纹种子</span>
          <button
            type="button"
            className="inline-flex items-center gap-1 text-xs text-[var(--color-primary)] hover:underline"
            onClick={() => setConfirmSeedOpen(true)}
          >
            <RefreshCw className="w-3 h-3" />
            重新生成
          </button>
        </div>
        <Input value={config.seed ?? ''} onChange={e => update({ seed: e.target.value || undefined })} placeholder="留空则启动时按实例 ID 自动生成" />
      </div>

      <ConfirmModal
        open={confirmSeedOpen}
        onClose={() => setConfirmSeedOpen(false)}
        onConfirm={() => update({ seed: randomFingerprintSeed() })}
        title="重新生成指纹种子"
        content="重新生成后，会影响当前内核支持的随机指纹项；具体生效范围以检测结果为准。确定继续？"
        confirmText="确定重新生成"
      />

      <Modal
        open={capabilitiesOpen}
        onClose={() => setCapabilitiesOpen(false)}
        title="指纹能力覆盖"
        width="860px"
        footer={<Button variant="secondary" onClick={() => setCapabilitiesOpen(false)}>关闭</Button>}
      >
        <div className="rounded-lg border border-[var(--color-border)] overflow-hidden">
          <div className="grid grid-cols-[120px_96px_minmax(0,1fr)] gap-3 px-3 py-2 text-xs font-medium text-[var(--color-text-muted)] border-b border-[var(--color-border)] bg-[var(--color-bg-hover)]">
            <div>能力</div>
            <div>模式</div>
            <div>覆盖</div>
          </div>
          {FINGERPRINT_CAPABILITIES.map(item => (
            <div key={item.id} className="grid grid-cols-[120px_96px_minmax(0,1fr)] gap-3 px-3 py-2 text-xs border-b last:border-b-0 border-[var(--color-border)]">
              <div className="font-medium text-[var(--color-text-primary)]">{item.name}</div>
              <div className="text-[var(--color-text-secondary)]">{capabilityModeLabel(item.mode)}</div>
              <div className="text-[var(--color-text-muted)]">{item.coverage}</div>
            </div>
          ))}
        </div>
      </Modal>

      <Modal
        open={advancedHelpOpen}
        onClose={() => setAdvancedHelpOpen(false)}
        title="原始参数使用方式"
        width="980px"
        footer={<Button variant="secondary" onClick={() => setAdvancedHelpOpen(false)}>关闭</Button>}
      >
        <div className="rounded-lg border border-[var(--color-border)] overflow-hidden">
          <div className="grid grid-cols-[220px_minmax(0,1fr)_minmax(220px,0.8fr)] gap-3 px-3 py-2 text-xs font-medium text-[var(--color-text-muted)] border-b border-[var(--color-border)] bg-[var(--color-bg-hover)]">
            <div>参数</div>
            <div>用途</div>
            <div>示例</div>
          </div>
          {ADVANCED_ARG_HELP_ROWS.map(row => (
            <div key={row.arg} className="grid grid-cols-[220px_minmax(0,1fr)_minmax(220px,0.8fr)] gap-3 px-3 py-2 text-xs border-b last:border-b-0 border-[var(--color-border)]">
              <code className="break-all text-[var(--color-text-primary)]">{row.arg}</code>
              <div className="text-[var(--color-text-secondary)]">{row.usage}</div>
              <code className="break-all text-[var(--color-text-muted)]">{row.example}</code>
            </div>
          ))}
        </div>
      </Modal>

      <FingerprintSection title="快速生成">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <FormItem label="快速预设">
            <Select value="" onChange={e => handlePresetChange(e.target.value)} options={PRESET_OPTIONS} />
          </FormItem>

          <FormItem label="高级画像">
            <Select value="" onChange={e => handlePersonaChange(e.target.value)} options={PERSONA_OPTIONS} />
          </FormItem>
        </div>
        <div className="flex justify-end">
          <Button type="button" variant="secondary" size="sm" onClick={() => setCapabilitiesOpen(true)}>
            查看能力覆盖
          </Button>
        </div>
      </FingerprintSection>

      <FingerprintSection title="身份与定位">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <FormItem label="浏览器品牌">
            <Select value={config.brand ?? ''} onChange={e => update({ brand: e.target.value || undefined })} options={BRAND_OPTIONS} />
          </FormItem>
          <FormItem label="品牌版本">
            <EditableOptionInput value={config.brandVersion ?? ''} onChange={nextValue => update({ brandVersion: nextValue || undefined })} options={BRAND_VERSION_OPTIONS} placeholder="默认跟随内核" />
          </FormItem>
          <FormItem label="平台">
            <Select value={config.platform ?? ''} onChange={e => update({ platform: e.target.value || undefined })} options={PLATFORM_OPTIONS} />
          </FormItem>
          <FormItem label="系统版本">
            <EditableOptionInput value={config.platformVersion ?? ''} onChange={nextValue => update({ platformVersion: nextValue || undefined })} options={PLATFORM_VERSION_OPTIONS} placeholder="如 15.2.0" />
          </FormItem>
          <FormItem label="语言">
            <Select value={config.lang ?? ''} onChange={e => update({ lang: e.target.value || undefined, acceptLang: undefined })} options={LANG_OPTIONS} />
          </FormItem>
          <FormItem label="语言列表">
            <EditableOptionInput value={config.acceptLang ?? ''} onChange={nextValue => update({ acceptLang: nextValue || undefined })} options={ACCEPT_LANG_OPTIONS} placeholder={config.lang ? `默认 ${config.lang.split(/[-_]/)[0] === config.lang ? config.lang : `${config.lang},${config.lang.split(/[-_]/)[0]}`}` : '如 ja-JP,ja'} />
          </FormItem>
          <FormItem label="时区">
            <Select
              value={config.timezone ?? ''}
              onChange={e => update({ timezone: e.target.value || undefined })}
              options={TIMEZONE_OPTIONS.map(opt => opt.value === 'system' ? { ...opt, label: `跟随系统时区 (当前: ${getSystemTimezone()})` } : opt)}
            />
          </FormItem>
        </div>
      </FingerprintSection>

      <FingerprintSection title="设备与网络">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <FormItem label="窗口大小">
            <Select value={config.resolution ?? ''} onChange={e => update({ resolution: e.target.value || undefined })} options={RESOLUTION_OPTIONS} />
          </FormItem>
          {config.resolution === 'custom' && (
            <FormItem label="自定义分辨率">
              <Input value={config.customResolution ?? ''} onChange={e => update({ customResolution: e.target.value || undefined })} placeholder="1920,1080" />
            </FormItem>
          )}
          <FormItem label="CPU 核心数">
            <Select value={config.hardwareConcurrency ?? ''} onChange={e => update({ hardwareConcurrency: e.target.value || undefined })} options={HARDWARE_CONCURRENCY_OPTIONS} />
          </FormItem>
          <FormItem label="WebRTC 策略">
            <Select value={config.webrtcPolicy ?? ''} onChange={e => update({ webrtcPolicy: e.target.value || undefined })} options={WEBRTC_OPTIONS} />
          </FormItem>
        </div>
      </FingerprintSection>

      <FingerprintSection title="兼容伪装">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <FormItem label="Canvas 噪声">
            <Select value={config.canvasNoise ?? ''} onChange={e => update({ canvasNoise: e.target.value || undefined })} options={NOISE_OPTIONS} />
          </FormItem>
          <FormItem label="ClientRects 噪声">
            <Select value={config.clientRectsNoise ?? ''} onChange={e => update({ clientRectsNoise: e.target.value || undefined })} options={NOISE_OPTIONS} />
          </FormItem>
        </div>

        <div className="rounded-lg border border-[var(--color-border)] bg-[var(--color-bg-surface)] p-3 space-y-3">
          <div className="flex items-center justify-between gap-3">
            <div className="text-sm font-medium text-[var(--color-text-primary)]">禁用某项伪装</div>
            <div className="text-xs text-[var(--color-text-muted)]">关闭开关 = 保持伪装</div>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-2">
            {SPOOFING_OPTIONS.map(option => (
              <label key={option.value} className="flex items-center justify-between gap-3 rounded-lg border border-[var(--color-border-muted)] bg-[var(--color-bg-subtle)] px-3 py-2 text-sm text-[var(--color-text-primary)]">
                <span>禁用 {option.label}</span>
                <Switch
                  checked={(config.disableSpoofing ?? []).includes(option.value)}
                  onChange={checked => toggleDisableSpoofing(option.value, checked)}
                />
              </label>
            ))}
          </div>
        </div>
      </FingerprintSection>

      <div className="border border-[var(--color-border)] rounded-lg overflow-hidden">
        <button
          type="button"
          className="w-full flex items-center justify-between px-4 py-2.5 text-sm text-[var(--color-text-muted)] hover:bg-[var(--color-bg-hover)] transition-colors"
          onClick={() => setAdvancedOpen(v => !v)}
        >
          <span className="inline-flex items-center gap-2">
            <span>高级模式（原始参数）</span>
            <span
              role="button"
              tabIndex={0}
              className="inline-flex h-5 w-5 items-center justify-center rounded-full text-[var(--color-text-muted)] hover:bg-[var(--color-bg-muted)] hover:text-[var(--color-text-primary)]"
              onClick={event => {
                event.stopPropagation()
                setAdvancedHelpOpen(true)
              }}
              onKeyDown={event => {
                if (event.key === 'Enter' || event.key === ' ') {
                  event.preventDefault()
                  event.stopPropagation()
                  setAdvancedHelpOpen(true)
                }
              }}
              aria-label="查看原始参数使用方式"
            >
              <HelpCircle className="h-4 w-4" />
            </span>
          </span>
          {advancedOpen ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
        </button>
        {advancedOpen && (
          <div className="px-4 pb-4 pt-2 border-t border-[var(--color-border)]">
            <p className="text-xs text-[var(--color-text-muted)] mb-2">未建模参数会保留；本地实测无效的旧版细项保存时移除。</p>
            <Textarea
              value={advancedText}
              onChange={e => handleAdvancedChange(e.target.value)}
              rows={6}
              placeholder="--fingerprint-brand=Chrome"
            />
          </div>
        )}
      </div>
    </div>
  )
}
