(function () {
	'use strict';

	var commonjsGlobal = typeof globalThis !== 'undefined' ? globalThis : typeof window !== 'undefined' ? window : typeof global !== 'undefined' ? global : typeof self !== 'undefined' ? self : {};

	function createCommonjsModule(fn, module) {
		return module = { exports: {} }, fn(module, module.exports), module.exports;
	}

	var quarterOfYear = createCommonjsModule(function (module, exports) {
	!function(t,n){module.exports=n();}(commonjsGlobal,(function(){var t="month",n="quarter";return function(e,i){var r=i.prototype;r.quarter=function(t){return this.$utils().u(t)?Math.ceil((this.month()+1)/3):this.month(this.month()%3+3*(t-1))};var s=r.add;r.add=function(e,i){return e=Number(e),this.$utils().p(i)===n?this.add(3*e,t):s.bind(this)(e,i)};var u=r.startOf;r.startOf=function(e,i){var r=this.$utils(),s=!!r.u(i)||i;if(r.p(e)===n){var o=this.quarter()-1;return s?this.month(3*o).startOf(t).startOf("day"):this.month(3*o+2).endOf(t).endOf("day")}return u.bind(this)(e,i)};}}));
	});

	var dayjs_min = createCommonjsModule(function (module, exports) {
	!function(t,e){module.exports=e();}(commonjsGlobal,(function(){var t=1e3,e=6e4,n=36e5,r="millisecond",i="second",s="minute",u="hour",a="day",o="week",c="month",f="quarter",h="year",d="date",l="Invalid Date",$=/^(\d{4})[-/]?(\d{1,2})?[-/]?(\d{0,2})[Tt\s]*(\d{1,2})?:?(\d{1,2})?:?(\d{1,2})?[.:]?(\d+)?$/,y=/\[([^\]]+)]|Y{1,4}|M{1,4}|D{1,2}|d{1,4}|H{1,2}|h{1,2}|a|A|m{1,2}|s{1,2}|Z{1,2}|SSS/g,M={name:"en",weekdays:"Sunday_Monday_Tuesday_Wednesday_Thursday_Friday_Saturday".split("_"),months:"January_February_March_April_May_June_July_August_September_October_November_December".split("_"),ordinal:function(t){var e=["th","st","nd","rd"],n=t%100;return "["+t+(e[(n-20)%10]||e[n]||e[0])+"]"}},m=function(t,e,n){var r=String(t);return !r||r.length>=e?t:""+Array(e+1-r.length).join(n)+t},v={s:m,z:function(t){var e=-t.utcOffset(),n=Math.abs(e),r=Math.floor(n/60),i=n%60;return (e<=0?"+":"-")+m(r,2,"0")+":"+m(i,2,"0")},m:function t(e,n){if(e.date()<n.date())return -t(n,e);var r=12*(n.year()-e.year())+(n.month()-e.month()),i=e.clone().add(r,c),s=n-i<0,u=e.clone().add(r+(s?-1:1),c);return +(-(r+(n-i)/(s?i-u:u-i))||0)},a:function(t){return t<0?Math.ceil(t)||0:Math.floor(t)},p:function(t){return {M:c,y:h,w:o,d:a,D:d,h:u,m:s,s:i,ms:r,Q:f}[t]||String(t||"").toLowerCase().replace(/s$/,"")},u:function(t){return void 0===t}},g="en",D={};D[g]=M;var p="$isDayjsObject",S=function(t){return t instanceof _||!(!t||!t[p])},w=function t(e,n,r){var i;if(!e)return g;if("string"==typeof e){var s=e.toLowerCase();D[s]&&(i=s),n&&(D[s]=n,i=s);var u=e.split("-");if(!i&&u.length>1)return t(u[0])}else {var a=e.name;D[a]=e,i=a;}return !r&&i&&(g=i),i||!r&&g},O=function(t,e){if(S(t))return t.clone();var n="object"==typeof e?e:{};return n.date=t,n.args=arguments,new _(n)},b=v;b.l=w,b.i=S,b.w=function(t,e){return O(t,{locale:e.$L,utc:e.$u,x:e.$x,$offset:e.$offset})};var _=function(){function M(t){this.$L=w(t.locale,null,!0),this.parse(t),this.$x=this.$x||t.x||{},this[p]=!0;}var m=M.prototype;return m.parse=function(t){this.$d=function(t){var e=t.date,n=t.utc;if(null===e)return new Date(NaN);if(b.u(e))return new Date;if(e instanceof Date)return new Date(e);if("string"==typeof e&&!/Z$/i.test(e)){var r=e.match($);if(r){var i=r[2]-1||0,s=(r[7]||"0").substring(0,3);return n?new Date(Date.UTC(r[1],i,r[3]||1,r[4]||0,r[5]||0,r[6]||0,s)):new Date(r[1],i,r[3]||1,r[4]||0,r[5]||0,r[6]||0,s)}}return new Date(e)}(t),this.init();},m.init=function(){var t=this.$d;this.$y=t.getFullYear(),this.$M=t.getMonth(),this.$D=t.getDate(),this.$W=t.getDay(),this.$H=t.getHours(),this.$m=t.getMinutes(),this.$s=t.getSeconds(),this.$ms=t.getMilliseconds();},m.$utils=function(){return b},m.isValid=function(){return !(this.$d.toString()===l)},m.isSame=function(t,e){var n=O(t);return this.startOf(e)<=n&&n<=this.endOf(e)},m.isAfter=function(t,e){return O(t)<this.startOf(e)},m.isBefore=function(t,e){return this.endOf(e)<O(t)},m.$g=function(t,e,n){return b.u(t)?this[e]:this.set(n,t)},m.unix=function(){return Math.floor(this.valueOf()/1e3)},m.valueOf=function(){return this.$d.getTime()},m.startOf=function(t,e){var n=this,r=!!b.u(e)||e,f=b.p(t),l=function(t,e){var i=b.w(n.$u?Date.UTC(n.$y,e,t):new Date(n.$y,e,t),n);return r?i:i.endOf(a)},$=function(t,e){return b.w(n.toDate()[t].apply(n.toDate("s"),(r?[0,0,0,0]:[23,59,59,999]).slice(e)),n)},y=this.$W,M=this.$M,m=this.$D,v="set"+(this.$u?"UTC":"");switch(f){case h:return r?l(1,0):l(31,11);case c:return r?l(1,M):l(0,M+1);case o:var g=this.$locale().weekStart||0,D=(y<g?y+7:y)-g;return l(r?m-D:m+(6-D),M);case a:case d:return $(v+"Hours",0);case u:return $(v+"Minutes",1);case s:return $(v+"Seconds",2);case i:return $(v+"Milliseconds",3);default:return this.clone()}},m.endOf=function(t){return this.startOf(t,!1)},m.$set=function(t,e){var n,o=b.p(t),f="set"+(this.$u?"UTC":""),l=(n={},n[a]=f+"Date",n[d]=f+"Date",n[c]=f+"Month",n[h]=f+"FullYear",n[u]=f+"Hours",n[s]=f+"Minutes",n[i]=f+"Seconds",n[r]=f+"Milliseconds",n)[o],$=o===a?this.$D+(e-this.$W):e;if(o===c||o===h){var y=this.clone().set(d,1);y.$d[l]($),y.init(),this.$d=y.set(d,Math.min(this.$D,y.daysInMonth())).$d;}else l&&this.$d[l]($);return this.init(),this},m.set=function(t,e){return this.clone().$set(t,e)},m.get=function(t){return this[b.p(t)]()},m.add=function(r,f){var d,l=this;r=Number(r);var $=b.p(f),y=function(t){var e=O(l);return b.w(e.date(e.date()+Math.round(t*r)),l)};if($===c)return this.set(c,this.$M+r);if($===h)return this.set(h,this.$y+r);if($===a)return y(1);if($===o)return y(7);var M=(d={},d[s]=e,d[u]=n,d[i]=t,d)[$]||1,m=this.$d.getTime()+r*M;return b.w(m,this)},m.subtract=function(t,e){return this.add(-1*t,e)},m.format=function(t){var e=this,n=this.$locale();if(!this.isValid())return n.invalidDate||l;var r=t||"YYYY-MM-DDTHH:mm:ssZ",i=b.z(this),s=this.$H,u=this.$m,a=this.$M,o=n.weekdays,c=n.months,f=n.meridiem,h=function(t,n,i,s){return t&&(t[n]||t(e,r))||i[n].slice(0,s)},d=function(t){return b.s(s%12||12,t,"0")},$=f||function(t,e,n){var r=t<12?"AM":"PM";return n?r.toLowerCase():r};return r.replace(y,(function(t,r){return r||function(t){switch(t){case"YY":return String(e.$y).slice(-2);case"YYYY":return b.s(e.$y,4,"0");case"M":return a+1;case"MM":return b.s(a+1,2,"0");case"MMM":return h(n.monthsShort,a,c,3);case"MMMM":return h(c,a);case"D":return e.$D;case"DD":return b.s(e.$D,2,"0");case"d":return String(e.$W);case"dd":return h(n.weekdaysMin,e.$W,o,2);case"ddd":return h(n.weekdaysShort,e.$W,o,3);case"dddd":return o[e.$W];case"H":return String(s);case"HH":return b.s(s,2,"0");case"h":return d(1);case"hh":return d(2);case"a":return $(s,u,!0);case"A":return $(s,u,!1);case"m":return String(u);case"mm":return b.s(u,2,"0");case"s":return String(e.$s);case"ss":return b.s(e.$s,2,"0");case"SSS":return b.s(e.$ms,3,"0");case"Z":return i}return null}(t)||i.replace(":","")}))},m.utcOffset=function(){return 15*-Math.round(this.$d.getTimezoneOffset()/15)},m.diff=function(r,d,l){var $,y=this,M=b.p(d),m=O(r),v=(m.utcOffset()-this.utcOffset())*e,g=this-m,D=function(){return b.m(y,m)};switch(M){case h:$=D()/12;break;case c:$=D();break;case f:$=D()/3;break;case o:$=(g-v)/6048e5;break;case a:$=(g-v)/864e5;break;case u:$=g/n;break;case s:$=g/e;break;case i:$=g/t;break;default:$=g;}return l?$:b.a($)},m.daysInMonth=function(){return this.endOf(c).$D},m.$locale=function(){return D[this.$L]},m.locale=function(t,e){if(!t)return this.$L;var n=this.clone(),r=w(t,e,!0);return r&&(n.$L=r),n},m.clone=function(){return b.w(this.$d,this)},m.toDate=function(){return new Date(this.valueOf())},m.toJSON=function(){return this.isValid()?this.toISOString():null},m.toISOString=function(){return this.$d.toISOString()},m.toString=function(){return this.$d.toUTCString()},M}(),k=_.prototype;return O.prototype=k,[["$ms",r],["$s",i],["$m",s],["$H",u],["$W",a],["$M",c],["$y",h],["$D",d]].forEach((function(t){k[t[1]]=function(e){return this.$g(e,t[0],t[1])};})),O.extend=function(t,e){return t.$i||(t(e,_,O),t.$i=!0),O},O.locale=w,O.isDayjs=S,O.unix=function(t){return O(1e3*t)},O.en=D[g],O.Ls=D,O.p={},O}));
	});

	var Meridiem;
	(function (Meridiem) {
	    Meridiem[Meridiem["AM"] = 0] = "AM";
	    Meridiem[Meridiem["PM"] = 1] = "PM";
	})(Meridiem || (Meridiem = {}));
	var Weekday;
	(function (Weekday) {
	    Weekday[Weekday["SUNDAY"] = 0] = "SUNDAY";
	    Weekday[Weekday["MONDAY"] = 1] = "MONDAY";
	    Weekday[Weekday["TUESDAY"] = 2] = "TUESDAY";
	    Weekday[Weekday["WEDNESDAY"] = 3] = "WEDNESDAY";
	    Weekday[Weekday["THURSDAY"] = 4] = "THURSDAY";
	    Weekday[Weekday["FRIDAY"] = 5] = "FRIDAY";
	    Weekday[Weekday["SATURDAY"] = 6] = "SATURDAY";
	})(Weekday || (Weekday = {}));
	var Month;
	(function (Month) {
	    Month[Month["JANUARY"] = 1] = "JANUARY";
	    Month[Month["FEBRUARY"] = 2] = "FEBRUARY";
	    Month[Month["MARCH"] = 3] = "MARCH";
	    Month[Month["APRIL"] = 4] = "APRIL";
	    Month[Month["MAY"] = 5] = "MAY";
	    Month[Month["JUNE"] = 6] = "JUNE";
	    Month[Month["JULY"] = 7] = "JULY";
	    Month[Month["AUGUST"] = 8] = "AUGUST";
	    Month[Month["SEPTEMBER"] = 9] = "SEPTEMBER";
	    Month[Month["OCTOBER"] = 10] = "OCTOBER";
	    Month[Month["NOVEMBER"] = 11] = "NOVEMBER";
	    Month[Month["DECEMBER"] = 12] = "DECEMBER";
	})(Month || (Month = {}));

	function implyTheNextDay(component, targetDayJs) {
	    targetDayJs = targetDayJs.add(1, "day");
	    implySimilarDate(component, targetDayJs);
	    implySimilarTime(component, targetDayJs);
	}
	function assignSimilarDate(component, targetDayJs) {
	    component.assign("day", targetDayJs.date());
	    component.assign("month", targetDayJs.month() + 1);
	    component.assign("year", targetDayJs.year());
	}
	function assignSimilarTime(component, targetDayJs) {
	    component.assign("hour", targetDayJs.hour());
	    component.assign("minute", targetDayJs.minute());
	    component.assign("second", targetDayJs.second());
	    component.assign("millisecond", targetDayJs.millisecond());
	    if (component.get("hour") < 12) {
	        component.assign("meridiem", Meridiem.AM);
	    }
	    else {
	        component.assign("meridiem", Meridiem.PM);
	    }
	}
	function implySimilarDate(component, targetDayJs) {
	    component.imply("day", targetDayJs.date());
	    component.imply("month", targetDayJs.month() + 1);
	    component.imply("year", targetDayJs.year());
	}
	function implySimilarTime(component, targetDayJs) {
	    component.imply("hour", targetDayJs.hour());
	    component.imply("minute", targetDayJs.minute());
	    component.imply("second", targetDayJs.second());
	    component.imply("millisecond", targetDayJs.millisecond());
	}

	const TIMEZONE_ABBR_MAP = {
	    ACDT: 630,
	    ACST: 570,
	    ADT: -180,
	    AEDT: 660,
	    AEST: 600,
	    AFT: 270,
	    AKDT: -480,
	    AKST: -540,
	    ALMT: 360,
	    AMST: -180,
	    AMT: -240,
	    ANAST: 720,
	    ANAT: 720,
	    AQTT: 300,
	    ART: -180,
	    AST: -240,
	    AWDT: 540,
	    AWST: 480,
	    AZOST: 0,
	    AZOT: -60,
	    AZST: 300,
	    AZT: 240,
	    BNT: 480,
	    BOT: -240,
	    BRST: -120,
	    BRT: -180,
	    BST: 60,
	    BTT: 360,
	    CAST: 480,
	    CAT: 120,
	    CCT: 390,
	    CDT: -300,
	    CEST: 120,
	    CET: {
	        timezoneOffsetDuringDst: 2 * 60,
	        timezoneOffsetNonDst: 60,
	        dstStart: (year) => getLastWeekdayOfMonth(year, Month.MARCH, Weekday.SUNDAY, 2),
	        dstEnd: (year) => getLastWeekdayOfMonth(year, Month.OCTOBER, Weekday.SUNDAY, 3),
	    },
	    CHADT: 825,
	    CHAST: 765,
	    CKT: -600,
	    CLST: -180,
	    CLT: -240,
	    COT: -300,
	    CST: -360,
	    CT: {
	        timezoneOffsetDuringDst: -5 * 60,
	        timezoneOffsetNonDst: -6 * 60,
	        dstStart: (year) => getNthWeekdayOfMonth(year, Month.MARCH, Weekday.SUNDAY, 2, 2),
	        dstEnd: (year) => getNthWeekdayOfMonth(year, Month.NOVEMBER, Weekday.SUNDAY, 1, 2),
	    },
	    CVT: -60,
	    CXT: 420,
	    ChST: 600,
	    DAVT: 420,
	    EASST: -300,
	    EAST: -360,
	    EAT: 180,
	    ECT: -300,
	    EDT: -240,
	    EEST: 180,
	    EET: 120,
	    EGST: 0,
	    EGT: -60,
	    EST: -300,
	    ET: {
	        timezoneOffsetDuringDst: -4 * 60,
	        timezoneOffsetNonDst: -5 * 60,
	        dstStart: (year) => getNthWeekdayOfMonth(year, Month.MARCH, Weekday.SUNDAY, 2, 2),
	        dstEnd: (year) => getNthWeekdayOfMonth(year, Month.NOVEMBER, Weekday.SUNDAY, 1, 2),
	    },
	    FJST: 780,
	    FJT: 720,
	    FKST: -180,
	    FKT: -240,
	    FNT: -120,
	    GALT: -360,
	    GAMT: -540,
	    GET: 240,
	    GFT: -180,
	    GILT: 720,
	    GMT: 0,
	    GST: 240,
	    GYT: -240,
	    HAA: -180,
	    HAC: -300,
	    HADT: -540,
	    HAE: -240,
	    HAP: -420,
	    HAR: -360,
	    HAST: -600,
	    HAT: -90,
	    HAY: -480,
	    HKT: 480,
	    HLV: -210,
	    HNA: -240,
	    HNC: -360,
	    HNE: -300,
	    HNP: -480,
	    HNR: -420,
	    HNT: -150,
	    HNY: -540,
	    HOVT: 420,
	    ICT: 420,
	    IDT: 180,
	    IOT: 360,
	    IRDT: 270,
	    IRKST: 540,
	    IRKT: 540,
	    IRST: 210,
	    IST: 330,
	    JST: 540,
	    KGT: 360,
	    KRAST: 480,
	    KRAT: 480,
	    KST: 540,
	    KUYT: 240,
	    LHDT: 660,
	    LHST: 630,
	    LINT: 840,
	    MAGST: 720,
	    MAGT: 720,
	    MART: -510,
	    MAWT: 300,
	    MDT: -360,
	    MESZ: 120,
	    MEZ: 60,
	    MHT: 720,
	    MMT: 390,
	    MSD: 240,
	    MSK: 180,
	    MST: -420,
	    MT: {
	        timezoneOffsetDuringDst: -6 * 60,
	        timezoneOffsetNonDst: -7 * 60,
	        dstStart: (year) => getNthWeekdayOfMonth(year, Month.MARCH, Weekday.SUNDAY, 2, 2),
	        dstEnd: (year) => getNthWeekdayOfMonth(year, Month.NOVEMBER, Weekday.SUNDAY, 1, 2),
	    },
	    MUT: 240,
	    MVT: 300,
	    MYT: 480,
	    NCT: 660,
	    NDT: -90,
	    NFT: 690,
	    NOVST: 420,
	    NOVT: 360,
	    NPT: 345,
	    NST: -150,
	    NUT: -660,
	    NZDT: 780,
	    NZST: 720,
	    OMSST: 420,
	    OMST: 420,
	    PDT: -420,
	    PET: -300,
	    PETST: 720,
	    PETT: 720,
	    PGT: 600,
	    PHOT: 780,
	    PHT: 480,
	    PKT: 300,
	    PMDT: -120,
	    PMST: -180,
	    PONT: 660,
	    PST: -480,
	    PT: {
	        timezoneOffsetDuringDst: -7 * 60,
	        timezoneOffsetNonDst: -8 * 60,
	        dstStart: (year) => getNthWeekdayOfMonth(year, Month.MARCH, Weekday.SUNDAY, 2, 2),
	        dstEnd: (year) => getNthWeekdayOfMonth(year, Month.NOVEMBER, Weekday.SUNDAY, 1, 2),
	    },
	    PWT: 540,
	    PYST: -180,
	    PYT: -240,
	    RET: 240,
	    SAMT: 240,
	    SAST: 120,
	    SBT: 660,
	    SCT: 240,
	    SGT: 480,
	    SRT: -180,
	    SST: -660,
	    TAHT: -600,
	    TFT: 300,
	    TJT: 300,
	    TKT: 780,
	    TLT: 540,
	    TMT: 300,
	    TVT: 720,
	    ULAT: 480,
	    UTC: 0,
	    UYST: -120,
	    UYT: -180,
	    UZT: 300,
	    VET: -210,
	    VLAST: 660,
	    VLAT: 660,
	    VUT: 660,
	    WAST: 120,
	    WAT: 60,
	    WEST: 60,
	    WESZ: 60,
	    WET: 0,
	    WEZ: 0,
	    WFT: 720,
	    WGST: -120,
	    WGT: -180,
	    WIB: 420,
	    WIT: 540,
	    WITA: 480,
	    WST: 780,
	    WT: 0,
	    YAKST: 600,
	    YAKT: 600,
	    YAPT: 600,
	    YEKST: 360,
	    YEKT: 360,
	};
	function getNthWeekdayOfMonth(year, month, weekday, n, hour = 0) {
	    let dayOfMonth = 0;
	    let i = 0;
	    while (i < n) {
	        dayOfMonth++;
	        const date = new Date(year, month - 1, dayOfMonth);
	        if (date.getDay() === weekday)
	            i++;
	    }
	    return new Date(year, month - 1, dayOfMonth, hour);
	}
	function getLastWeekdayOfMonth(year, month, weekday, hour = 0) {
	    const oneIndexedWeekday = weekday === 0 ? 7 : weekday;
	    const date = new Date(year, month - 1 + 1, 1, 12);
	    const firstWeekdayNextMonth = date.getDay() === 0 ? 7 : date.getDay();
	    let dayDiff;
	    if (firstWeekdayNextMonth === oneIndexedWeekday)
	        dayDiff = 7;
	    else if (firstWeekdayNextMonth < oneIndexedWeekday)
	        dayDiff = 7 + firstWeekdayNextMonth - oneIndexedWeekday;
	    else
	        dayDiff = firstWeekdayNextMonth - oneIndexedWeekday;
	    date.setDate(date.getDate() - dayDiff);
	    return new Date(year, month - 1, date.getDate(), hour);
	}
	function toTimezoneOffset(timezoneInput, date, timezoneOverrides = {}) {
	    if (timezoneInput == null) {
	        return null;
	    }
	    if (typeof timezoneInput === "number") {
	        return timezoneInput;
	    }
	    const matchedTimezone = timezoneOverrides[timezoneInput] ?? TIMEZONE_ABBR_MAP[timezoneInput];
	    if (matchedTimezone == null) {
	        return null;
	    }
	    if (typeof matchedTimezone == "number") {
	        return matchedTimezone;
	    }
	    if (date == null) {
	        return null;
	    }
	    if (dayjs_min(date).isAfter(matchedTimezone.dstStart(date.getFullYear())) &&
	        !dayjs_min(date).isAfter(matchedTimezone.dstEnd(date.getFullYear()))) {
	        return matchedTimezone.timezoneOffsetDuringDst;
	    }
	    return matchedTimezone.timezoneOffsetNonDst;
	}

	dayjs_min.extend(quarterOfYear);
	class ReferenceWithTimezone {
	    constructor(input) {
	        input = input ?? new Date();
	        if (input instanceof Date) {
	            this.instant = input;
	        }
	        else {
	            this.instant = input.instant ?? new Date();
	            this.timezoneOffset = toTimezoneOffset(input.timezone, this.instant);
	        }
	    }
	    getDateWithAdjustedTimezone() {
	        return new Date(this.instant.getTime() + this.getSystemTimezoneAdjustmentMinute(this.instant) * 60000);
	    }
	    getSystemTimezoneAdjustmentMinute(date, overrideTimezoneOffset) {
	        if (!date || date.getTime() < 0) {
	            date = new Date();
	        }
	        const currentTimezoneOffset = -date.getTimezoneOffset();
	        const targetTimezoneOffset = overrideTimezoneOffset ?? this.timezoneOffset ?? currentTimezoneOffset;
	        return currentTimezoneOffset - targetTimezoneOffset;
	    }
	}
	class ParsingComponents {
	    constructor(reference, knownComponents) {
	        this._tags = new Set();
	        this.reference = reference;
	        this.knownValues = {};
	        this.impliedValues = {};
	        if (knownComponents) {
	            for (const key in knownComponents) {
	                this.knownValues[key] = knownComponents[key];
	            }
	        }
	        const refDayJs = dayjs_min(reference.instant);
	        this.imply("day", refDayJs.date());
	        this.imply("month", refDayJs.month() + 1);
	        this.imply("year", refDayJs.year());
	        this.imply("hour", 12);
	        this.imply("minute", 0);
	        this.imply("second", 0);
	        this.imply("millisecond", 0);
	    }
	    get(component) {
	        if (component in this.knownValues) {
	            return this.knownValues[component];
	        }
	        if (component in this.impliedValues) {
	            return this.impliedValues[component];
	        }
	        return null;
	    }
	    isCertain(component) {
	        return component in this.knownValues;
	    }
	    getCertainComponents() {
	        return Object.keys(this.knownValues);
	    }
	    imply(component, value) {
	        if (component in this.knownValues) {
	            return this;
	        }
	        this.impliedValues[component] = value;
	        return this;
	    }
	    assign(component, value) {
	        this.knownValues[component] = value;
	        delete this.impliedValues[component];
	        return this;
	    }
	    delete(component) {
	        delete this.knownValues[component];
	        delete this.impliedValues[component];
	    }
	    clone() {
	        const component = new ParsingComponents(this.reference);
	        component.knownValues = {};
	        component.impliedValues = {};
	        for (const key in this.knownValues) {
	            component.knownValues[key] = this.knownValues[key];
	        }
	        for (const key in this.impliedValues) {
	            component.impliedValues[key] = this.impliedValues[key];
	        }
	        return component;
	    }
	    isOnlyDate() {
	        return !this.isCertain("hour") && !this.isCertain("minute") && !this.isCertain("second");
	    }
	    isOnlyTime() {
	        return !this.isCertain("weekday") && !this.isCertain("day") && !this.isCertain("month");
	    }
	    isOnlyWeekdayComponent() {
	        return this.isCertain("weekday") && !this.isCertain("day") && !this.isCertain("month");
	    }
	    isDateWithUnknownYear() {
	        return this.isCertain("month") && !this.isCertain("year");
	    }
	    isValidDate() {
	        const date = this.dateWithoutTimezoneAdjustment();
	        if (date.getFullYear() !== this.get("year"))
	            return false;
	        if (date.getMonth() !== this.get("month") - 1)
	            return false;
	        if (date.getDate() !== this.get("day"))
	            return false;
	        if (this.get("hour") != null && date.getHours() != this.get("hour"))
	            return false;
	        if (this.get("minute") != null && date.getMinutes() != this.get("minute"))
	            return false;
	        return true;
	    }
	    toString() {
	        return `[ParsingComponents {
            tags: ${JSON.stringify(Array.from(this._tags).sort())}, 
            knownValues: ${JSON.stringify(this.knownValues)}, 
            impliedValues: ${JSON.stringify(this.impliedValues)}}, 
            reference: ${JSON.stringify(this.reference)}]`;
	    }
	    dayjs() {
	        return dayjs_min(this.date());
	    }
	    date() {
	        const date = this.dateWithoutTimezoneAdjustment();
	        const timezoneAdjustment = this.reference.getSystemTimezoneAdjustmentMinute(date, this.get("timezoneOffset"));
	        return new Date(date.getTime() + timezoneAdjustment * 60000);
	    }
	    addTag(tag) {
	        this._tags.add(tag);
	        return this;
	    }
	    addTags(tags) {
	        for (const tag of tags) {
	            this._tags.add(tag);
	        }
	        return this;
	    }
	    tags() {
	        return new Set(this._tags);
	    }
	    dateWithoutTimezoneAdjustment() {
	        const date = new Date(this.get("year"), this.get("month") - 1, this.get("day"), this.get("hour"), this.get("minute"), this.get("second"), this.get("millisecond"));
	        date.setFullYear(this.get("year"));
	        return date;
	    }
	    static createRelativeFromReference(reference, fragments) {
	        let date = dayjs_min(reference.instant);
	        for (const key in fragments) {
	            date = date.add(fragments[key], key);
	        }
	        const components = new ParsingComponents(reference);
	        if (fragments["hour"] || fragments["minute"] || fragments["second"]) {
	            assignSimilarTime(components, date);
	            assignSimilarDate(components, date);
	            if (reference.timezoneOffset !== null) {
	                components.assign("timezoneOffset", -reference.instant.getTimezoneOffset());
	            }
	        }
	        else {
	            implySimilarTime(components, date);
	            if (reference.timezoneOffset !== null) {
	                components.imply("timezoneOffset", -reference.instant.getTimezoneOffset());
	            }
	            if (fragments["d"]) {
	                components.assign("day", date.date());
	                components.assign("month", date.month() + 1);
	                components.assign("year", date.year());
	            }
	            else {
	                if (fragments["week"]) {
	                    components.imply("weekday", date.day());
	                }
	                components.imply("day", date.date());
	                if (fragments["month"]) {
	                    components.assign("month", date.month() + 1);
	                    components.assign("year", date.year());
	                }
	                else {
	                    components.imply("month", date.month() + 1);
	                    if (fragments["year"]) {
	                        components.assign("year", date.year());
	                    }
	                    else {
	                        components.imply("year", date.year());
	                    }
	                }
	            }
	        }
	        return components;
	    }
	}
	class ParsingResult {
	    constructor(reference, index, text, start, end) {
	        this.reference = reference;
	        this.refDate = reference.instant;
	        this.index = index;
	        this.text = text;
	        this.start = start || new ParsingComponents(reference);
	        this.end = end;
	    }
	    clone() {
	        const result = new ParsingResult(this.reference, this.index, this.text);
	        result.start = this.start ? this.start.clone() : null;
	        result.end = this.end ? this.end.clone() : null;
	        return result;
	    }
	    date() {
	        return this.start.date();
	    }
	    tags() {
	        const combinedTags = new Set(this.start.tags());
	        if (this.end) {
	            for (const tag of this.end.tags()) {
	                combinedTags.add(tag);
	            }
	        }
	        return combinedTags;
	    }
	    toString() {
	        const tags = Array.from(this.tags()).sort();
	        return `[ParsingResult {index: ${this.index}, text: '${this.text}', tags: ${JSON.stringify(tags)} ...}]`;
	    }
	}

	function repeatedTimeunitPattern(prefix, singleTimeunitPattern, connectorPattern = "\\s{0,5},?\\s{0,5}") {
	    const singleTimeunitPatternNoCapture = singleTimeunitPattern.replace(/\((?!\?)/g, "(?:");
	    return `${prefix}${singleTimeunitPatternNoCapture}(?:${connectorPattern}${singleTimeunitPatternNoCapture}){0,10}`;
	}
	function extractTerms(dictionary) {
	    let keys;
	    if (dictionary instanceof Array) {
	        keys = [...dictionary];
	    }
	    else if (dictionary instanceof Map) {
	        keys = Array.from(dictionary.keys());
	    }
	    else {
	        keys = Object.keys(dictionary);
	    }
	    return keys;
	}
	function matchAnyPattern(dictionary) {
	    const joinedTerms = extractTerms(dictionary)
	        .sort((a, b) => b.length - a.length)
	        .join("|")
	        .replace(/\./g, "\\.");
	    return `(?:${joinedTerms})`;
	}

	function findMostLikelyADYear(yearNumber) {
	    if (yearNumber < 100) {
	        if (yearNumber > 50) {
	            yearNumber = yearNumber + 1900;
	        }
	        else {
	            yearNumber = yearNumber + 2000;
	        }
	    }
	    return yearNumber;
	}
	function findYearClosestToRef(refDate, day, month) {
	    const refMoment = dayjs_min(refDate);
	    let dateMoment = refMoment;
	    dateMoment = dateMoment.month(month - 1);
	    dateMoment = dateMoment.date(day);
	    dateMoment = dateMoment.year(refMoment.year());
	    const nextYear = dateMoment.add(1, "y");
	    const lastYear = dateMoment.add(-1, "y");
	    if (Math.abs(nextYear.diff(refMoment)) < Math.abs(dateMoment.diff(refMoment))) {
	        dateMoment = nextYear;
	    }
	    else if (Math.abs(lastYear.diff(refMoment)) < Math.abs(dateMoment.diff(refMoment))) {
	        dateMoment = lastYear;
	    }
	    return dateMoment.year();
	}

	const WEEKDAY_DICTIONARY = {
	    sunday: 0,
	    sun: 0,
	    "sun.": 0,
	    monday: 1,
	    mon: 1,
	    "mon.": 1,
	    tuesday: 2,
	    tue: 2,
	    "tue.": 2,
	    wednesday: 3,
	    wed: 3,
	    "wed.": 3,
	    thursday: 4,
	    thurs: 4,
	    "thurs.": 4,
	    thur: 4,
	    "thur.": 4,
	    thu: 4,
	    "thu.": 4,
	    friday: 5,
	    fri: 5,
	    "fri.": 5,
	    saturday: 6,
	    sat: 6,
	    "sat.": 6,
	};
	const FULL_MONTH_NAME_DICTIONARY = {
	    january: 1,
	    february: 2,
	    march: 3,
	    april: 4,
	    may: 5,
	    june: 6,
	    july: 7,
	    august: 8,
	    september: 9,
	    october: 10,
	    november: 11,
	    december: 12,
	};
	const MONTH_DICTIONARY = {
	    ...FULL_MONTH_NAME_DICTIONARY,
	    jan: 1,
	    "jan.": 1,
	    feb: 2,
	    "feb.": 2,
	    mar: 3,
	    "mar.": 3,
	    apr: 4,
	    "apr.": 4,
	    jun: 6,
	    "jun.": 6,
	    jul: 7,
	    "jul.": 7,
	    aug: 8,
	    "aug.": 8,
	    sep: 9,
	    "sep.": 9,
	    sept: 9,
	    "sept.": 9,
	    oct: 10,
	    "oct.": 10,
	    nov: 11,
	    "nov.": 11,
	    dec: 12,
	    "dec.": 12,
	};
	const INTEGER_WORD_DICTIONARY = {
	    one: 1,
	    two: 2,
	    three: 3,
	    four: 4,
	    five: 5,
	    six: 6,
	    seven: 7,
	    eight: 8,
	    nine: 9,
	    ten: 10,
	    eleven: 11,
	    twelve: 12,
	};
	const ORDINAL_WORD_DICTIONARY = {
	    first: 1,
	    second: 2,
	    third: 3,
	    fourth: 4,
	    fifth: 5,
	    sixth: 6,
	    seventh: 7,
	    eighth: 8,
	    ninth: 9,
	    tenth: 10,
	    eleventh: 11,
	    twelfth: 12,
	    thirteenth: 13,
	    fourteenth: 14,
	    fifteenth: 15,
	    sixteenth: 16,
	    seventeenth: 17,
	    eighteenth: 18,
	    nineteenth: 19,
	    twentieth: 20,
	    "twenty first": 21,
	    "twenty-first": 21,
	    "twenty second": 22,
	    "twenty-second": 22,
	    "twenty third": 23,
	    "twenty-third": 23,
	    "twenty fourth": 24,
	    "twenty-fourth": 24,
	    "twenty fifth": 25,
	    "twenty-fifth": 25,
	    "twenty sixth": 26,
	    "twenty-sixth": 26,
	    "twenty seventh": 27,
	    "twenty-seventh": 27,
	    "twenty eighth": 28,
	    "twenty-eighth": 28,
	    "twenty ninth": 29,
	    "twenty-ninth": 29,
	    "thirtieth": 30,
	    "thirty first": 31,
	    "thirty-first": 31,
	};
	const TIME_UNIT_DICTIONARY_NO_ABBR = {
	    second: "second",
	    seconds: "second",
	    minute: "minute",
	    minutes: "minute",
	    hour: "hour",
	    hours: "hour",
	    day: "d",
	    days: "d",
	    week: "week",
	    weeks: "week",
	    month: "month",
	    months: "month",
	    quarter: "quarter",
	    quarters: "quarter",
	    year: "year",
	    years: "year",
	};
	const TIME_UNIT_DICTIONARY = {
	    s: "second",
	    sec: "second",
	    second: "second",
	    seconds: "second",
	    m: "minute",
	    min: "minute",
	    mins: "minute",
	    minute: "minute",
	    minutes: "minute",
	    h: "hour",
	    hr: "hour",
	    hrs: "hour",
	    hour: "hour",
	    hours: "hour",
	    d: "d",
	    day: "d",
	    days: "d",
	    w: "w",
	    week: "week",
	    weeks: "week",
	    mo: "month",
	    mon: "month",
	    mos: "month",
	    month: "month",
	    months: "month",
	    qtr: "quarter",
	    quarter: "quarter",
	    quarters: "quarter",
	    y: "year",
	    yr: "year",
	    year: "year",
	    years: "year",
	    ...TIME_UNIT_DICTIONARY_NO_ABBR,
	};
	const NUMBER_PATTERN = `(?:${matchAnyPattern(INTEGER_WORD_DICTIONARY)}|[0-9]+|[0-9]+\\.[0-9]+|half(?:\\s{0,2}an?)?|an?\\b(?:\\s{0,2}few)?|few|several|the|a?\\s{0,2}couple\\s{0,2}(?:of)?)`;
	function parseNumberPattern(match) {
	    const num = match.toLowerCase();
	    if (INTEGER_WORD_DICTIONARY[num] !== undefined) {
	        return INTEGER_WORD_DICTIONARY[num];
	    }
	    else if (num === "a" || num === "an" || num == "the") {
	        return 1;
	    }
	    else if (num.match(/few/)) {
	        return 3;
	    }
	    else if (num.match(/half/)) {
	        return 0.5;
	    }
	    else if (num.match(/couple/)) {
	        return 2;
	    }
	    else if (num.match(/several/)) {
	        return 7;
	    }
	    return parseFloat(num);
	}
	const ORDINAL_NUMBER_PATTERN = `(?:${matchAnyPattern(ORDINAL_WORD_DICTIONARY)}|[0-9]{1,2}(?:st|nd|rd|th)?)`;
	function parseOrdinalNumberPattern(match) {
	    let num = match.toLowerCase();
	    if (ORDINAL_WORD_DICTIONARY[num] !== undefined) {
	        return ORDINAL_WORD_DICTIONARY[num];
	    }
	    num = num.replace(/(?:st|nd|rd|th)$/i, "");
	    return parseInt(num);
	}
	const YEAR_PATTERN = `(?:[1-9][0-9]{0,3}\\s{0,2}(?:BE|AD|BC|BCE|CE)|[1-2][0-9]{3}|[5-9][0-9]|2[0-5])`;
	function parseYear(match) {
	    if (/BE/i.test(match)) {
	        match = match.replace(/BE/i, "");
	        return parseInt(match) - 543;
	    }
	    if (/BCE?/i.test(match)) {
	        match = match.replace(/BCE?/i, "");
	        return -parseInt(match);
	    }
	    if (/(AD|CE)/i.test(match)) {
	        match = match.replace(/(AD|CE)/i, "");
	        return parseInt(match);
	    }
	    const rawYearNumber = parseInt(match);
	    return findMostLikelyADYear(rawYearNumber);
	}
	const SINGLE_TIME_UNIT_PATTERN = `(${NUMBER_PATTERN})\\s{0,3}(${matchAnyPattern(TIME_UNIT_DICTIONARY)})`;
	const SINGLE_TIME_UNIT_REGEX = new RegExp(SINGLE_TIME_UNIT_PATTERN, "i");
	const SINGLE_TIME_UNIT_NO_ABBR_PATTERN = `(${NUMBER_PATTERN})\\s{0,3}(${matchAnyPattern(TIME_UNIT_DICTIONARY_NO_ABBR)})`;
	const TIME_UNIT_CONNECTOR_PATTERN = `\\s{0,5},?(?:\\s*and)?\\s{0,5}`;
	const TIME_UNITS_PATTERN = repeatedTimeunitPattern(`(?:(?:about|around)\\s{0,3})?`, SINGLE_TIME_UNIT_PATTERN, TIME_UNIT_CONNECTOR_PATTERN);
	const TIME_UNITS_NO_ABBR_PATTERN = repeatedTimeunitPattern(`(?:(?:about|around)\\s{0,3})?`, SINGLE_TIME_UNIT_NO_ABBR_PATTERN, TIME_UNIT_CONNECTOR_PATTERN);
	function parseTimeUnits(timeunitText) {
	    const fragments = {};
	    let remainingText = timeunitText;
	    let match = SINGLE_TIME_UNIT_REGEX.exec(remainingText);
	    while (match) {
	        collectDateTimeFragment(fragments, match);
	        remainingText = remainingText.substring(match[0].length).trim();
	        match = SINGLE_TIME_UNIT_REGEX.exec(remainingText);
	    }
	    return fragments;
	}
	function collectDateTimeFragment(fragments, match) {
	    const num = parseNumberPattern(match[1]);
	    const unit = TIME_UNIT_DICTIONARY[match[2].toLowerCase()];
	    fragments[unit] = num;
	}

	class AbstractParserWithWordBoundaryChecking {
	    constructor() {
	        this.cachedInnerPattern = null;
	        this.cachedPattern = null;
	    }
	    innerPatternHasChange(context, currentInnerPattern) {
	        return this.innerPattern(context) !== currentInnerPattern;
	    }
	    patternLeftBoundary() {
	        return `(\\W|^)`;
	    }
	    pattern(context) {
	        if (this.cachedInnerPattern) {
	            if (!this.innerPatternHasChange(context, this.cachedInnerPattern)) {
	                return this.cachedPattern;
	            }
	        }
	        this.cachedInnerPattern = this.innerPattern(context);
	        this.cachedPattern = new RegExp(`${this.patternLeftBoundary()}${this.cachedInnerPattern.source}`, this.cachedInnerPattern.flags);
	        return this.cachedPattern;
	    }
	    extract(context, match) {
	        const header = match[1] ?? "";
	        match.index = match.index + header.length;
	        match[0] = match[0].substring(header.length);
	        for (let i = 2; i < match.length; i++) {
	            match[i - 1] = match[i];
	        }
	        return this.innerExtract(context, match);
	    }
	}

	const PATTERN_WITH_OPTIONAL_PREFIX = new RegExp(`(?:(?:within|in|for)\\s*)?` +
	    `(?:(?:about|around|roughly|approximately|just)\\s*(?:~\\s*)?)?(${TIME_UNITS_PATTERN})(?=\\W|$)`, "i");
	const PATTERN_WITH_PREFIX = new RegExp(`(?:within|in|for)\\s*` +
	    `(?:(?:about|around|roughly|approximately|just)\\s*(?:~\\s*)?)?(${TIME_UNITS_PATTERN})(?=\\W|$)`, "i");
	const PATTERN_WITH_PREFIX_STRICT = new RegExp(`(?:within|in|for)\\s*` +
	    `(?:(?:about|around|roughly|approximately|just)\\s*(?:~\\s*)?)?(${TIME_UNITS_NO_ABBR_PATTERN})(?=\\W|$)`, "i");
	class ENTimeUnitWithinFormatParser extends AbstractParserWithWordBoundaryChecking {
	    constructor(strictMode) {
	        super();
	        this.strictMode = strictMode;
	    }
	    innerPattern(context) {
	        if (this.strictMode) {
	            return PATTERN_WITH_PREFIX_STRICT;
	        }
	        return context.option.forwardDate ? PATTERN_WITH_OPTIONAL_PREFIX : PATTERN_WITH_PREFIX;
	    }
	    innerExtract(context, match) {
	        if (match[0].match(/^for\s*the\s*\w+/)) {
	            return null;
	        }
	        const timeUnits = parseTimeUnits(match[1]);
	        return ParsingComponents.createRelativeFromReference(context.reference, timeUnits);
	    }
	}

	const PATTERN$d = new RegExp(`(?:on\\s{0,3})?` +
	    `(${ORDINAL_NUMBER_PATTERN})` +
	    `(?:` +
	    `\\s{0,3}(?:to|\\-|\\–|until|through|till)?\\s{0,3}` +
	    `(${ORDINAL_NUMBER_PATTERN})` +
	    ")?" +
	    `(?:-|/|\\s{0,3}(?:of)?\\s{0,3})` +
	    `(${matchAnyPattern(MONTH_DICTIONARY)})` +
	    "(?:" +
	    `(?:-|/|,?\\s{0,3})` +
	    `(${YEAR_PATTERN}(?![^\\s]\\d))` +
	    ")?" +
	    "(?=\\W|$)", "i");
	const DATE_GROUP$1 = 1;
	const DATE_TO_GROUP$1 = 2;
	const MONTH_NAME_GROUP$3 = 3;
	const YEAR_GROUP$4 = 4;
	class ENMonthNameLittleEndianParser extends AbstractParserWithWordBoundaryChecking {
	    innerPattern() {
	        return PATTERN$d;
	    }
	    innerExtract(context, match) {
	        const result = context.createParsingResult(match.index, match[0]);
	        const month = MONTH_DICTIONARY[match[MONTH_NAME_GROUP$3].toLowerCase()];
	        const day = parseOrdinalNumberPattern(match[DATE_GROUP$1]);
	        if (day > 31) {
	            match.index = match.index + match[DATE_GROUP$1].length;
	            return null;
	        }
	        result.start.assign("month", month);
	        result.start.assign("day", day);
	        if (match[YEAR_GROUP$4]) {
	            const yearNumber = parseYear(match[YEAR_GROUP$4]);
	            result.start.assign("year", yearNumber);
	        }
	        else {
	            const year = findYearClosestToRef(context.refDate, day, month);
	            result.start.imply("year", year);
	        }
	        if (match[DATE_TO_GROUP$1]) {
	            const endDate = parseOrdinalNumberPattern(match[DATE_TO_GROUP$1]);
	            result.end = result.start.clone();
	            result.end.assign("day", endDate);
	        }
	        return result;
	    }
	}

	const PATTERN$c = new RegExp(`(${matchAnyPattern(MONTH_DICTIONARY)})` +
	    "(?:-|/|\\s*,?\\s*)" +
	    `(${ORDINAL_NUMBER_PATTERN})(?!\\s*(?:am|pm))\\s*` +
	    "(?:" +
	    "(?:to|\\-)\\s*" +
	    `(${ORDINAL_NUMBER_PATTERN})\\s*` +
	    ")?" +
	    "(?:" +
	    `(?:-|/|\\s*,\\s*|\\s+)` +
	    `(${YEAR_PATTERN})` +
	    ")?" +
	    "(?=\\W|$)(?!\\:\\d)", "i");
	const MONTH_NAME_GROUP$2 = 1;
	const DATE_GROUP = 2;
	const DATE_TO_GROUP = 3;
	const YEAR_GROUP$3 = 4;
	class ENMonthNameMiddleEndianParser extends AbstractParserWithWordBoundaryChecking {
	    constructor(shouldSkipYearLikeDate) {
	        super();
	        this.shouldSkipYearLikeDate = shouldSkipYearLikeDate;
	    }
	    innerPattern() {
	        return PATTERN$c;
	    }
	    innerExtract(context, match) {
	        const month = MONTH_DICTIONARY[match[MONTH_NAME_GROUP$2].toLowerCase()];
	        const day = parseOrdinalNumberPattern(match[DATE_GROUP]);
	        if (day > 31) {
	            return null;
	        }
	        if (this.shouldSkipYearLikeDate) {
	            if (!match[DATE_TO_GROUP] && !match[YEAR_GROUP$3] && match[DATE_GROUP].match(/^2[0-5]$/)) {
	                return null;
	            }
	        }
	        const components = context
	            .createParsingComponents({
	            day: day,
	            month: month,
	        })
	            .addTag("parser/ENMonthNameMiddleEndianParser");
	        if (match[YEAR_GROUP$3]) {
	            const year = parseYear(match[YEAR_GROUP$3]);
	            components.assign("year", year);
	        }
	        else {
	            const year = findYearClosestToRef(context.refDate, day, month);
	            components.imply("year", year);
	        }
	        if (!match[DATE_TO_GROUP]) {
	            return components;
	        }
	        const endDate = parseOrdinalNumberPattern(match[DATE_TO_GROUP]);
	        const result = context.createParsingResult(match.index, match[0]);
	        result.start = components;
	        result.end = components.clone();
	        result.end.assign("day", endDate);
	        return result;
	    }
	}

	const PATTERN$b = new RegExp(`((?:in)\\s*)?` +
	    `(${matchAnyPattern(MONTH_DICTIONARY)})` +
	    `\\s*` +
	    `(?:` +
	    `[,-]?\\s*(${YEAR_PATTERN})?` +
	    ")?" +
	    "(?=[^\\s\\w]|\\s+[^0-9]|\\s+$|$)", "i");
	const PREFIX_GROUP$1 = 1;
	const MONTH_NAME_GROUP$1 = 2;
	const YEAR_GROUP$2 = 3;
	class ENMonthNameParser extends AbstractParserWithWordBoundaryChecking {
	    innerPattern() {
	        return PATTERN$b;
	    }
	    innerExtract(context, match) {
	        const monthName = match[MONTH_NAME_GROUP$1].toLowerCase();
	        if (match[0].length <= 3 && !FULL_MONTH_NAME_DICTIONARY[monthName]) {
	            return null;
	        }
	        const result = context.createParsingResult(match.index + (match[PREFIX_GROUP$1] || "").length, match.index + match[0].length);
	        result.start.imply("day", 1);
	        result.start.addTag("parser/ENMonthNameParser");
	        const month = MONTH_DICTIONARY[monthName];
	        result.start.assign("month", month);
	        if (match[YEAR_GROUP$2]) {
	            const year = parseYear(match[YEAR_GROUP$2]);
	            result.start.assign("year", year);
	        }
	        else {
	            const year = findYearClosestToRef(context.refDate, 1, month);
	            result.start.imply("year", year);
	        }
	        return result;
	    }
	}

	const PATTERN$a = new RegExp(`([0-9]{4})[\\.\\/\\s]` +
	    `(?:(${matchAnyPattern(MONTH_DICTIONARY)})|([0-9]{1,2}))[\\.\\/\\s]` +
	    `([0-9]{1,2})` +
	    "(?=\\W|$)", "i");
	const YEAR_NUMBER_GROUP$1 = 1;
	const MONTH_NAME_GROUP = 2;
	const MONTH_NUMBER_GROUP$1 = 3;
	const DATE_NUMBER_GROUP$1 = 4;
	class ENCasualYearMonthDayParser extends AbstractParserWithWordBoundaryChecking {
	    innerPattern() {
	        return PATTERN$a;
	    }
	    innerExtract(context, match) {
	        const month = match[MONTH_NUMBER_GROUP$1]
	            ? parseInt(match[MONTH_NUMBER_GROUP$1])
	            : MONTH_DICTIONARY[match[MONTH_NAME_GROUP].toLowerCase()];
	        if (month < 1 || month > 12) {
	            return null;
	        }
	        const year = parseInt(match[YEAR_NUMBER_GROUP$1]);
	        const day = parseInt(match[DATE_NUMBER_GROUP$1]);
	        return {
	            day: day,
	            month: month,
	            year: year,
	        };
	    }
	}

	const PATTERN$9 = new RegExp("([0-9]|0[1-9]|1[012])/([0-9]{4})" + "", "i");
	const MONTH_GROUP = 1;
	const YEAR_GROUP$1 = 2;
	class ENSlashMonthFormatParser extends AbstractParserWithWordBoundaryChecking {
	    innerPattern() {
	        return PATTERN$9;
	    }
	    innerExtract(context, match) {
	        const year = parseInt(match[YEAR_GROUP$1]);
	        const month = parseInt(match[MONTH_GROUP]);
	        return context.createParsingComponents().imply("day", 1).assign("month", month).assign("year", year);
	    }
	}

	function primaryTimePattern(leftBoundary, primaryPrefix, primarySuffix, flags) {
	    return new RegExp(`${leftBoundary}` +
	        `${primaryPrefix}` +
	        `(\\d{1,4})` +
	        `(?:` +
	        `(?:\\.|:|：)` +
	        `(\\d{1,2})` +
	        `(?:` +
	        `(?::|：)` +
	        `(\\d{2})` +
	        `(?:\\.(\\d{1,6}))?` +
	        `)?` +
	        `)?` +
	        `(?:\\s*(a\\.m\\.|p\\.m\\.|am?|pm?))?` +
	        `${primarySuffix}`, flags);
	}
	function followingTimePatten(followingPhase, followingSuffix) {
	    return new RegExp(`^(${followingPhase})` +
	        `(\\d{1,4})` +
	        `(?:` +
	        `(?:\\.|\\:|\\：)` +
	        `(\\d{1,2})` +
	        `(?:` +
	        `(?:\\.|\\:|\\：)` +
	        `(\\d{1,2})(?:\\.(\\d{1,6}))?` +
	        `)?` +
	        `)?` +
	        `(?:\\s*(a\\.m\\.|p\\.m\\.|am?|pm?))?` +
	        `${followingSuffix}`, "i");
	}
	const HOUR_GROUP = 2;
	const MINUTE_GROUP = 3;
	const SECOND_GROUP = 4;
	const MILLI_SECOND_GROUP = 5;
	const AM_PM_HOUR_GROUP = 6;
	class AbstractTimeExpressionParser {
	    constructor(strictMode = false) {
	        this.cachedPrimaryPrefix = null;
	        this.cachedPrimarySuffix = null;
	        this.cachedPrimaryTimePattern = null;
	        this.cachedFollowingPhase = null;
	        this.cachedFollowingSuffix = null;
	        this.cachedFollowingTimePatten = null;
	        this.strictMode = strictMode;
	    }
	    patternFlags() {
	        return "i";
	    }
	    primaryPatternLeftBoundary() {
	        return `(^|\\s|T|\\b)`;
	    }
	    primarySuffix() {
	        return `(?!/)(?=\\W|$)`;
	    }
	    followingSuffix() {
	        return `(?!/)(?=\\W|$)`;
	    }
	    pattern(context) {
	        return this.getPrimaryTimePatternThroughCache();
	    }
	    extract(context, match) {
	        const startComponents = this.extractPrimaryTimeComponents(context, match);
	        if (!startComponents) {
	            match.index += match[0].length;
	            return null;
	        }
	        const index = match.index + match[1].length;
	        const text = match[0].substring(match[1].length);
	        const result = context.createParsingResult(index, text, startComponents);
	        match.index += match[0].length;
	        const remainingText = context.text.substring(match.index);
	        const followingPattern = this.getFollowingTimePatternThroughCache();
	        const followingMatch = followingPattern.exec(remainingText);
	        if (text.match(/^\d{3,4}/) && followingMatch && followingMatch[0].match(/^\s*([+-])\s*\d{2,4}$/)) {
	            return null;
	        }
	        if (!followingMatch ||
	            followingMatch[0].match(/^\s*([+-])\s*\d{3,4}$/)) {
	            return this.checkAndReturnWithoutFollowingPattern(result);
	        }
	        result.end = this.extractFollowingTimeComponents(context, followingMatch, result);
	        if (result.end) {
	            result.text += followingMatch[0];
	        }
	        return this.checkAndReturnWithFollowingPattern(result);
	    }
	    extractPrimaryTimeComponents(context, match, strict = false) {
	        const components = context.createParsingComponents();
	        let minute = 0;
	        let meridiem = null;
	        let hour = parseInt(match[HOUR_GROUP]);
	        if (hour > 100) {
	            if (this.strictMode || match[MINUTE_GROUP] != null) {
	                return null;
	            }
	            minute = hour % 100;
	            hour = Math.floor(hour / 100);
	        }
	        if (hour > 24) {
	            return null;
	        }
	        if (match[MINUTE_GROUP] != null) {
	            if (match[MINUTE_GROUP].length == 1 && !match[AM_PM_HOUR_GROUP]) {
	                return null;
	            }
	            minute = parseInt(match[MINUTE_GROUP]);
	        }
	        if (minute >= 60) {
	            return null;
	        }
	        if (hour > 12) {
	            meridiem = Meridiem.PM;
	        }
	        if (match[AM_PM_HOUR_GROUP] != null) {
	            if (hour > 12)
	                return null;
	            const ampm = match[AM_PM_HOUR_GROUP][0].toLowerCase();
	            if (ampm == "a") {
	                meridiem = Meridiem.AM;
	                if (hour == 12) {
	                    hour = 0;
	                }
	            }
	            if (ampm == "p") {
	                meridiem = Meridiem.PM;
	                if (hour != 12) {
	                    hour += 12;
	                }
	            }
	        }
	        components.assign("hour", hour);
	        components.assign("minute", minute);
	        if (meridiem !== null) {
	            components.assign("meridiem", meridiem);
	        }
	        else {
	            if (hour < 12) {
	                components.imply("meridiem", Meridiem.AM);
	            }
	            else {
	                components.imply("meridiem", Meridiem.PM);
	            }
	        }
	        if (match[MILLI_SECOND_GROUP] != null) {
	            const millisecond = parseInt(match[MILLI_SECOND_GROUP].substring(0, 3));
	            if (millisecond >= 1000)
	                return null;
	            components.assign("millisecond", millisecond);
	        }
	        if (match[SECOND_GROUP] != null) {
	            const second = parseInt(match[SECOND_GROUP]);
	            if (second >= 60)
	                return null;
	            components.assign("second", second);
	        }
	        return components;
	    }
	    extractFollowingTimeComponents(context, match, result) {
	        const components = context.createParsingComponents();
	        if (match[MILLI_SECOND_GROUP] != null) {
	            const millisecond = parseInt(match[MILLI_SECOND_GROUP].substring(0, 3));
	            if (millisecond >= 1000)
	                return null;
	            components.assign("millisecond", millisecond);
	        }
	        if (match[SECOND_GROUP] != null) {
	            const second = parseInt(match[SECOND_GROUP]);
	            if (second >= 60)
	                return null;
	            components.assign("second", second);
	        }
	        let hour = parseInt(match[HOUR_GROUP]);
	        let minute = 0;
	        let meridiem = -1;
	        if (match[MINUTE_GROUP] != null) {
	            minute = parseInt(match[MINUTE_GROUP]);
	        }
	        else if (hour > 100) {
	            minute = hour % 100;
	            hour = Math.floor(hour / 100);
	        }
	        if (minute >= 60 || hour > 24) {
	            return null;
	        }
	        if (hour >= 12) {
	            meridiem = Meridiem.PM;
	        }
	        if (match[AM_PM_HOUR_GROUP] != null) {
	            if (hour > 12) {
	                return null;
	            }
	            const ampm = match[AM_PM_HOUR_GROUP][0].toLowerCase();
	            if (ampm == "a") {
	                meridiem = Meridiem.AM;
	                if (hour == 12) {
	                    hour = 0;
	                    if (!components.isCertain("day")) {
	                        components.imply("day", components.get("day") + 1);
	                    }
	                }
	            }
	            if (ampm == "p") {
	                meridiem = Meridiem.PM;
	                if (hour != 12)
	                    hour += 12;
	            }
	            if (!result.start.isCertain("meridiem")) {
	                if (meridiem == Meridiem.AM) {
	                    result.start.imply("meridiem", Meridiem.AM);
	                    if (result.start.get("hour") == 12) {
	                        result.start.assign("hour", 0);
	                    }
	                }
	                else {
	                    result.start.imply("meridiem", Meridiem.PM);
	                    if (result.start.get("hour") != 12) {
	                        result.start.assign("hour", result.start.get("hour") + 12);
	                    }
	                }
	            }
	        }
	        components.assign("hour", hour);
	        components.assign("minute", minute);
	        if (meridiem >= 0) {
	            components.assign("meridiem", meridiem);
	        }
	        else {
	            const startAtPM = result.start.isCertain("meridiem") && result.start.get("hour") > 12;
	            if (startAtPM) {
	                if (result.start.get("hour") - 12 > hour) {
	                    components.imply("meridiem", Meridiem.AM);
	                }
	                else if (hour <= 12) {
	                    components.assign("hour", hour + 12);
	                    components.assign("meridiem", Meridiem.PM);
	                }
	            }
	            else if (hour > 12) {
	                components.imply("meridiem", Meridiem.PM);
	            }
	            else if (hour <= 12) {
	                components.imply("meridiem", Meridiem.AM);
	            }
	        }
	        if (components.date().getTime() < result.start.date().getTime()) {
	            components.imply("day", components.get("day") + 1);
	        }
	        return components;
	    }
	    checkAndReturnWithoutFollowingPattern(result) {
	        if (result.text.match(/^\d$/)) {
	            return null;
	        }
	        if (result.text.match(/^\d\d\d+$/)) {
	            return null;
	        }
	        if (result.text.match(/\d[apAP]$/)) {
	            return null;
	        }
	        const endingWithNumbers = result.text.match(/[^\d:.](\d[\d.]+)$/);
	        if (endingWithNumbers) {
	            const endingNumbers = endingWithNumbers[1];
	            if (this.strictMode) {
	                return null;
	            }
	            if (endingNumbers.includes(".") && !endingNumbers.match(/\d(\.\d{2})+$/)) {
	                return null;
	            }
	            const endingNumberVal = parseInt(endingNumbers);
	            if (endingNumberVal > 24) {
	                return null;
	            }
	        }
	        return result;
	    }
	    checkAndReturnWithFollowingPattern(result) {
	        if (result.text.match(/^\d+-\d+$/)) {
	            return null;
	        }
	        const endingWithNumbers = result.text.match(/[^\d:.](\d[\d.]+)\s*-\s*(\d[\d.]+)$/);
	        if (endingWithNumbers) {
	            if (this.strictMode) {
	                return null;
	            }
	            const startingNumbers = endingWithNumbers[1];
	            const endingNumbers = endingWithNumbers[2];
	            if (endingNumbers.includes(".") && !endingNumbers.match(/\d(\.\d{2})+$/)) {
	                return null;
	            }
	            const endingNumberVal = parseInt(endingNumbers);
	            const startingNumberVal = parseInt(startingNumbers);
	            if (endingNumberVal > 24 || startingNumberVal > 24) {
	                return null;
	            }
	        }
	        return result;
	    }
	    getPrimaryTimePatternThroughCache() {
	        const primaryPrefix = this.primaryPrefix();
	        const primarySuffix = this.primarySuffix();
	        if (this.cachedPrimaryPrefix === primaryPrefix && this.cachedPrimarySuffix === primarySuffix) {
	            return this.cachedPrimaryTimePattern;
	        }
	        this.cachedPrimaryTimePattern = primaryTimePattern(this.primaryPatternLeftBoundary(), primaryPrefix, primarySuffix, this.patternFlags());
	        this.cachedPrimaryPrefix = primaryPrefix;
	        this.cachedPrimarySuffix = primarySuffix;
	        return this.cachedPrimaryTimePattern;
	    }
	    getFollowingTimePatternThroughCache() {
	        const followingPhase = this.followingPhase();
	        const followingSuffix = this.followingSuffix();
	        if (this.cachedFollowingPhase === followingPhase && this.cachedFollowingSuffix === followingSuffix) {
	            return this.cachedFollowingTimePatten;
	        }
	        this.cachedFollowingTimePatten = followingTimePatten(followingPhase, followingSuffix);
	        this.cachedFollowingPhase = followingPhase;
	        this.cachedFollowingSuffix = followingSuffix;
	        return this.cachedFollowingTimePatten;
	    }
	}

	class ENTimeExpressionParser extends AbstractTimeExpressionParser {
	    constructor(strictMode) {
	        super(strictMode);
	    }
	    followingPhase() {
	        return "\\s*(?:\\-|\\–|\\~|\\〜|to|until|through|till|\\?)\\s*";
	    }
	    primaryPrefix() {
	        return "(?:(?:at|from)\\s*)??";
	    }
	    primarySuffix() {
	        return "(?:\\s*(?:o\\W*clock|at\\s*night|in\\s*the\\s*(?:morning|afternoon)))?(?!/)(?=\\W|$)";
	    }
	    extractPrimaryTimeComponents(context, match) {
	        const components = super.extractPrimaryTimeComponents(context, match);
	        if (!components) {
	            return components;
	        }
	        if (match[0].endsWith("night")) {
	            const hour = components.get("hour");
	            if (hour >= 6 && hour < 12) {
	                components.assign("hour", components.get("hour") + 12);
	                components.assign("meridiem", Meridiem.PM);
	            }
	            else if (hour < 6) {
	                components.assign("meridiem", Meridiem.AM);
	            }
	        }
	        if (match[0].endsWith("afternoon")) {
	            components.assign("meridiem", Meridiem.PM);
	            const hour = components.get("hour");
	            if (hour >= 0 && hour <= 6) {
	                components.assign("hour", components.get("hour") + 12);
	            }
	        }
	        if (match[0].endsWith("morning")) {
	            components.assign("meridiem", Meridiem.AM);
	            const hour = components.get("hour");
	            if (hour < 12) {
	                components.assign("hour", components.get("hour"));
	            }
	        }
	        return components.addTag("parser/ENTimeExpressionParser");
	    }
	}

	function reverseTimeUnits(timeUnits) {
	    const reversed = {};
	    for (const key in timeUnits) {
	        reversed[key] = -timeUnits[key];
	    }
	    return reversed;
	}
	function addImpliedTimeUnits(components, timeUnits) {
	    const output = components.clone();
	    let date = components.dayjs();
	    for (const key in timeUnits) {
	        date = date.add(timeUnits[key], key);
	    }
	    if ("day" in timeUnits || "d" in timeUnits || "week" in timeUnits || "month" in timeUnits || "year" in timeUnits) {
	        output.imply("day", date.date());
	        output.imply("month", date.month() + 1);
	        output.imply("year", date.year());
	    }
	    if ("second" in timeUnits || "minute" in timeUnits || "hour" in timeUnits) {
	        output.imply("second", date.second());
	        output.imply("minute", date.minute());
	        output.imply("hour", date.hour());
	    }
	    return output;
	}

	const PATTERN$8 = new RegExp(`(${TIME_UNITS_PATTERN})\\s{0,5}(?:ago|before|earlier)(?=\\W|$)`, "i");
	const STRICT_PATTERN$1 = new RegExp(`(${TIME_UNITS_NO_ABBR_PATTERN})\\s{0,5}(?:ago|before|earlier)(?=\\W|$)`, "i");
	class ENTimeUnitAgoFormatParser extends AbstractParserWithWordBoundaryChecking {
	    constructor(strictMode) {
	        super();
	        this.strictMode = strictMode;
	    }
	    innerPattern() {
	        return this.strictMode ? STRICT_PATTERN$1 : PATTERN$8;
	    }
	    innerExtract(context, match) {
	        const timeUnits = parseTimeUnits(match[1]);
	        const outputTimeUnits = reverseTimeUnits(timeUnits);
	        return ParsingComponents.createRelativeFromReference(context.reference, outputTimeUnits);
	    }
	}

	const PATTERN$7 = new RegExp(`(${TIME_UNITS_PATTERN})\\s{0,5}(?:later|after|from now|henceforth|forward|out)` + "(?=(?:\\W|$))", "i");
	const STRICT_PATTERN = new RegExp(`(${TIME_UNITS_NO_ABBR_PATTERN})\\s{0,5}(later|after|from now)(?=\\W|$)`, "i");
	const GROUP_NUM_TIMEUNITS = 1;
	class ENTimeUnitLaterFormatParser extends AbstractParserWithWordBoundaryChecking {
	    constructor(strictMode) {
	        super();
	        this.strictMode = strictMode;
	    }
	    innerPattern() {
	        return this.strictMode ? STRICT_PATTERN : PATTERN$7;
	    }
	    innerExtract(context, match) {
	        const fragments = parseTimeUnits(match[GROUP_NUM_TIMEUNITS]);
	        return ParsingComponents.createRelativeFromReference(context.reference, fragments);
	    }
	}

	class Filter {
	    refine(context, results) {
	        return results.filter((r) => this.isValid(context, r));
	    }
	}
	class MergingRefiner {
	    refine(context, results) {
	        if (results.length < 2) {
	            return results;
	        }
	        const mergedResults = [];
	        let curResult = results[0];
	        let nextResult = null;
	        for (let i = 1; i < results.length; i++) {
	            nextResult = results[i];
	            const textBetween = context.text.substring(curResult.index + curResult.text.length, nextResult.index);
	            if (!this.shouldMergeResults(textBetween, curResult, nextResult, context)) {
	                mergedResults.push(curResult);
	                curResult = nextResult;
	            }
	            else {
	                const left = curResult;
	                const right = nextResult;
	                const mergedResult = this.mergeResults(textBetween, left, right, context);
	                context.debug(() => {
	                    console.log(`${this.constructor.name} merged ${left} and ${right} into ${mergedResult}`);
	                });
	                curResult = mergedResult;
	            }
	        }
	        if (curResult != null) {
	            mergedResults.push(curResult);
	        }
	        return mergedResults;
	    }
	}

	class AbstractMergeDateRangeRefiner extends MergingRefiner {
	    shouldMergeResults(textBetween, currentResult, nextResult) {
	        return !currentResult.end && !nextResult.end && textBetween.match(this.patternBetween()) != null;
	    }
	    mergeResults(textBetween, fromResult, toResult) {
	        if (!fromResult.start.isOnlyWeekdayComponent() && !toResult.start.isOnlyWeekdayComponent()) {
	            toResult.start.getCertainComponents().forEach((key) => {
	                if (!fromResult.start.isCertain(key)) {
	                    fromResult.start.imply(key, toResult.start.get(key));
	                }
	            });
	            fromResult.start.getCertainComponents().forEach((key) => {
	                if (!toResult.start.isCertain(key)) {
	                    toResult.start.imply(key, fromResult.start.get(key));
	                }
	            });
	        }
	        if (fromResult.start.date().getTime() > toResult.start.date().getTime()) {
	            let fromMoment = fromResult.start.dayjs();
	            let toMoment = toResult.start.dayjs();
	            if (toResult.start.isOnlyWeekdayComponent() && toMoment.add(7, "days").isAfter(fromMoment)) {
	                toMoment = toMoment.add(7, "days");
	                toResult.start.imply("day", toMoment.date());
	                toResult.start.imply("month", toMoment.month() + 1);
	                toResult.start.imply("year", toMoment.year());
	            }
	            else if (fromResult.start.isOnlyWeekdayComponent() && fromMoment.add(-7, "days").isBefore(toMoment)) {
	                fromMoment = fromMoment.add(-7, "days");
	                fromResult.start.imply("day", fromMoment.date());
	                fromResult.start.imply("month", fromMoment.month() + 1);
	                fromResult.start.imply("year", fromMoment.year());
	            }
	            else if (toResult.start.isDateWithUnknownYear() && toMoment.add(1, "years").isAfter(fromMoment)) {
	                toMoment = toMoment.add(1, "years");
	                toResult.start.imply("year", toMoment.year());
	            }
	            else if (fromResult.start.isDateWithUnknownYear() && fromMoment.add(-1, "years").isBefore(toMoment)) {
	                fromMoment = fromMoment.add(-1, "years");
	                fromResult.start.imply("year", fromMoment.year());
	            }
	            else {
	                [toResult, fromResult] = [fromResult, toResult];
	            }
	        }
	        const result = fromResult.clone();
	        result.start = fromResult.start;
	        result.end = toResult.start;
	        result.index = Math.min(fromResult.index, toResult.index);
	        if (fromResult.index < toResult.index) {
	            result.text = fromResult.text + textBetween + toResult.text;
	        }
	        else {
	            result.text = toResult.text + textBetween + fromResult.text;
	        }
	        return result;
	    }
	}

	class ENMergeDateRangeRefiner extends AbstractMergeDateRangeRefiner {
	    patternBetween() {
	        return /^\s*(to|-|–|until|through|till)\s*$/i;
	    }
	}

	function mergeDateTimeResult(dateResult, timeResult) {
	    const result = dateResult.clone();
	    const beginDate = dateResult.start;
	    const beginTime = timeResult.start;
	    result.start = mergeDateTimeComponent(beginDate, beginTime);
	    if (dateResult.end != null || timeResult.end != null) {
	        const endDate = dateResult.end == null ? dateResult.start : dateResult.end;
	        const endTime = timeResult.end == null ? timeResult.start : timeResult.end;
	        const endDateTime = mergeDateTimeComponent(endDate, endTime);
	        if (dateResult.end == null && endDateTime.date().getTime() < result.start.date().getTime()) {
	            const nextDayJs = endDateTime.dayjs().add(1, "day");
	            if (endDateTime.isCertain("day")) {
	                assignSimilarDate(endDateTime, nextDayJs);
	            }
	            else {
	                implySimilarDate(endDateTime, nextDayJs);
	            }
	        }
	        result.end = endDateTime;
	    }
	    return result;
	}
	function mergeDateTimeComponent(dateComponent, timeComponent) {
	    const dateTimeComponent = dateComponent.clone();
	    if (timeComponent.isCertain("hour")) {
	        dateTimeComponent.assign("hour", timeComponent.get("hour"));
	        dateTimeComponent.assign("minute", timeComponent.get("minute"));
	        if (timeComponent.isCertain("second")) {
	            dateTimeComponent.assign("second", timeComponent.get("second"));
	            if (timeComponent.isCertain("millisecond")) {
	                dateTimeComponent.assign("millisecond", timeComponent.get("millisecond"));
	            }
	            else {
	                dateTimeComponent.imply("millisecond", timeComponent.get("millisecond"));
	            }
	        }
	        else {
	            dateTimeComponent.imply("second", timeComponent.get("second"));
	            dateTimeComponent.imply("millisecond", timeComponent.get("millisecond"));
	        }
	    }
	    else {
	        dateTimeComponent.imply("hour", timeComponent.get("hour"));
	        dateTimeComponent.imply("minute", timeComponent.get("minute"));
	        dateTimeComponent.imply("second", timeComponent.get("second"));
	        dateTimeComponent.imply("millisecond", timeComponent.get("millisecond"));
	    }
	    if (timeComponent.isCertain("timezoneOffset")) {
	        dateTimeComponent.assign("timezoneOffset", timeComponent.get("timezoneOffset"));
	    }
	    if (timeComponent.isCertain("meridiem")) {
	        dateTimeComponent.assign("meridiem", timeComponent.get("meridiem"));
	    }
	    else if (timeComponent.get("meridiem") != null && dateTimeComponent.get("meridiem") == null) {
	        dateTimeComponent.imply("meridiem", timeComponent.get("meridiem"));
	    }
	    if (dateTimeComponent.get("meridiem") == Meridiem.PM && dateTimeComponent.get("hour") < 12) {
	        if (timeComponent.isCertain("hour")) {
	            dateTimeComponent.assign("hour", dateTimeComponent.get("hour") + 12);
	        }
	        else {
	            dateTimeComponent.imply("hour", dateTimeComponent.get("hour") + 12);
	        }
	    }
	    dateTimeComponent.addTags(dateComponent.tags());
	    dateTimeComponent.addTags(timeComponent.tags());
	    return dateTimeComponent;
	}

	class AbstractMergeDateTimeRefiner extends MergingRefiner {
	    shouldMergeResults(textBetween, currentResult, nextResult) {
	        return (((currentResult.start.isOnlyDate() && nextResult.start.isOnlyTime()) ||
	            (nextResult.start.isOnlyDate() && currentResult.start.isOnlyTime())) &&
	            textBetween.match(this.patternBetween()) != null);
	    }
	    mergeResults(textBetween, currentResult, nextResult) {
	        const result = currentResult.start.isOnlyDate()
	            ? mergeDateTimeResult(currentResult, nextResult)
	            : mergeDateTimeResult(nextResult, currentResult);
	        result.index = currentResult.index;
	        result.text = currentResult.text + textBetween + nextResult.text;
	        return result;
	    }
	}

	class ENMergeDateTimeRefiner extends AbstractMergeDateTimeRefiner {
	    patternBetween() {
	        return new RegExp("^\\s*(T|at|after|before|on|of|,|-)?\\s*$");
	    }
	}

	const TIMEZONE_NAME_PATTERN = new RegExp("^\\s*,?\\s*\\(?([A-Z]{2,4})\\)?(?=\\W|$)", "i");
	class ExtractTimezoneAbbrRefiner {
	    constructor(timezoneOverrides) {
	        this.timezoneOverrides = timezoneOverrides;
	    }
	    refine(context, results) {
	        const timezoneOverrides = context.option.timezones ?? {};
	        results.forEach((result) => {
	            const suffix = context.text.substring(result.index + result.text.length);
	            const match = TIMEZONE_NAME_PATTERN.exec(suffix);
	            if (!match) {
	                return;
	            }
	            const timezoneAbbr = match[1].toUpperCase();
	            const refDate = result.start.date() ?? result.refDate ?? new Date();
	            const tzOverrides = { ...this.timezoneOverrides, ...timezoneOverrides };
	            const extractedTimezoneOffset = toTimezoneOffset(timezoneAbbr, refDate, tzOverrides);
	            if (extractedTimezoneOffset == null) {
	                return;
	            }
	            context.debug(() => {
	                console.log(`Extracting timezone: '${timezoneAbbr}' into: ${extractedTimezoneOffset} for: ${result.start}`);
	            });
	            const currentTimezoneOffset = result.start.get("timezoneOffset");
	            if (currentTimezoneOffset !== null && extractedTimezoneOffset != currentTimezoneOffset) {
	                if (result.start.isCertain("timezoneOffset")) {
	                    return;
	                }
	                if (timezoneAbbr != match[1]) {
	                    return;
	                }
	            }
	            if (result.start.isOnlyDate()) {
	                if (timezoneAbbr != match[1]) {
	                    return;
	                }
	            }
	            result.text += match[0];
	            if (!result.start.isCertain("timezoneOffset")) {
	                result.start.assign("timezoneOffset", extractedTimezoneOffset);
	            }
	            if (result.end != null && !result.end.isCertain("timezoneOffset")) {
	                result.end.assign("timezoneOffset", extractedTimezoneOffset);
	            }
	        });
	        return results;
	    }
	}

	const TIMEZONE_OFFSET_PATTERN = new RegExp("^\\s*(?:\\(?(?:GMT|UTC)\\s?)?([+-])(\\d{1,2})(?::?(\\d{2}))?\\)?", "i");
	const TIMEZONE_OFFSET_SIGN_GROUP = 1;
	const TIMEZONE_OFFSET_HOUR_OFFSET_GROUP = 2;
	const TIMEZONE_OFFSET_MINUTE_OFFSET_GROUP = 3;
	class ExtractTimezoneOffsetRefiner {
	    refine(context, results) {
	        results.forEach(function (result) {
	            if (result.start.isCertain("timezoneOffset")) {
	                return;
	            }
	            const suffix = context.text.substring(result.index + result.text.length);
	            const match = TIMEZONE_OFFSET_PATTERN.exec(suffix);
	            if (!match) {
	                return;
	            }
	            context.debug(() => {
	                console.log(`Extracting timezone: '${match[0]}' into : ${result}`);
	            });
	            const hourOffset = parseInt(match[TIMEZONE_OFFSET_HOUR_OFFSET_GROUP]);
	            const minuteOffset = parseInt(match[TIMEZONE_OFFSET_MINUTE_OFFSET_GROUP] || "0");
	            let timezoneOffset = hourOffset * 60 + minuteOffset;
	            if (timezoneOffset > 14 * 60) {
	                return;
	            }
	            if (match[TIMEZONE_OFFSET_SIGN_GROUP] === "-") {
	                timezoneOffset = -timezoneOffset;
	            }
	            if (result.end != null) {
	                result.end.assign("timezoneOffset", timezoneOffset);
	            }
	            result.start.assign("timezoneOffset", timezoneOffset);
	            result.text += match[0];
	        });
	        return results;
	    }
	}

	class OverlapRemovalRefiner {
	    refine(context, results) {
	        if (results.length < 2) {
	            return results;
	        }
	        const filteredResults = [];
	        let prevResult = results[0];
	        for (let i = 1; i < results.length; i++) {
	            const result = results[i];
	            if (result.index >= prevResult.index + prevResult.text.length) {
	                filteredResults.push(prevResult);
	                prevResult = result;
	                continue;
	            }
	            let kept = null;
	            let removed = null;
	            if (result.text.length > prevResult.text.length) {
	                kept = result;
	                removed = prevResult;
	            }
	            else {
	                kept = prevResult;
	                removed = result;
	            }
	            context.debug(() => {
	                console.log(`${this.constructor.name} remove ${removed} by ${kept}`);
	            });
	            prevResult = kept;
	        }
	        if (prevResult != null) {
	            filteredResults.push(prevResult);
	        }
	        return filteredResults;
	    }
	}

	class ForwardDateRefiner {
	    refine(context, results) {
	        if (!context.option.forwardDate) {
	            return results;
	        }
	        results.forEach(function (result) {
	            let refMoment = dayjs_min(context.refDate);
	            if (result.start.isOnlyTime() && refMoment.isAfter(result.start.dayjs())) {
	                refMoment = refMoment.add(1, "day");
	                implySimilarDate(result.start, refMoment);
	                if (result.end && result.end.isOnlyTime()) {
	                    implySimilarDate(result.end, refMoment);
	                    if (result.start.dayjs().isAfter(result.end.dayjs())) {
	                        refMoment = refMoment.add(1, "day");
	                        implySimilarDate(result.end, refMoment);
	                    }
	                }
	            }
	            if (result.start.isOnlyWeekdayComponent() && refMoment.isAfter(result.start.dayjs())) {
	                if (refMoment.day() >= result.start.get("weekday")) {
	                    refMoment = refMoment.day(result.start.get("weekday") + 7);
	                }
	                else {
	                    refMoment = refMoment.day(result.start.get("weekday"));
	                }
	                result.start.imply("day", refMoment.date());
	                result.start.imply("month", refMoment.month() + 1);
	                result.start.imply("year", refMoment.year());
	                context.debug(() => {
	                    console.log(`Forward weekly adjusted for ${result} (${result.start})`);
	                });
	                if (result.end && result.end.isOnlyWeekdayComponent()) {
	                    if (refMoment.day() > result.end.get("weekday")) {
	                        refMoment = refMoment.day(result.end.get("weekday") + 7);
	                    }
	                    else {
	                        refMoment = refMoment.day(result.end.get("weekday"));
	                    }
	                    result.end.imply("day", refMoment.date());
	                    result.end.imply("month", refMoment.month() + 1);
	                    result.end.imply("year", refMoment.year());
	                    context.debug(() => {
	                        console.log(`Forward weekly adjusted for ${result} (${result.end})`);
	                    });
	                }
	            }
	            if (result.start.isDateWithUnknownYear() && refMoment.isAfter(result.start.dayjs())) {
	                for (let i = 0; i < 3 && refMoment.isAfter(result.start.dayjs()); i++) {
	                    result.start.imply("year", result.start.get("year") + 1);
	                    context.debug(() => {
	                        console.log(`Forward yearly adjusted for ${result} (${result.start})`);
	                    });
	                    if (result.end && !result.end.isCertain("year")) {
	                        result.end.imply("year", result.end.get("year") + 1);
	                        context.debug(() => {
	                            console.log(`Forward yearly adjusted for ${result} (${result.end})`);
	                        });
	                    }
	                }
	            }
	        });
	        return results;
	    }
	}

	class UnlikelyFormatFilter extends Filter {
	    constructor(strictMode) {
	        super();
	        this.strictMode = strictMode;
	    }
	    isValid(context, result) {
	        if (result.text.replace(" ", "").match(/^\d*(\.\d*)?$/)) {
	            context.debug(() => {
	                console.log(`Removing unlikely result '${result.text}'`);
	            });
	            return false;
	        }
	        if (!result.start.isValidDate()) {
	            context.debug(() => {
	                console.log(`Removing invalid result: ${result} (${result.start})`);
	            });
	            return false;
	        }
	        if (result.end && !result.end.isValidDate()) {
	            context.debug(() => {
	                console.log(`Removing invalid result: ${result} (${result.end})`);
	            });
	            return false;
	        }
	        if (this.strictMode) {
	            return this.isStrictModeValid(context, result);
	        }
	        return true;
	    }
	    isStrictModeValid(context, result) {
	        if (result.start.isOnlyWeekdayComponent()) {
	            context.debug(() => {
	                console.log(`(Strict) Removing weekday only component: ${result} (${result.end})`);
	            });
	            return false;
	        }
	        if (result.start.isOnlyTime() && (!result.start.isCertain("hour") || !result.start.isCertain("minute"))) {
	            context.debug(() => {
	                console.log(`(Strict) Removing uncertain time component: ${result} (${result.end})`);
	            });
	            return false;
	        }
	        return true;
	    }
	}

	const PATTERN$6 = new RegExp("([0-9]{4})\\-([0-9]{1,2})\\-([0-9]{1,2})" +
	    "(?:T" +
	    "([0-9]{1,2}):([0-9]{1,2})" +
	    "(?:" +
	    ":([0-9]{1,2})(?:\\.(\\d{1,4}))?" +
	    ")?" +
	    "(?:" +
	    "Z|([+-]\\d{2}):?(\\d{2})?" +
	    ")?" +
	    ")?" +
	    "(?=\\W|$)", "i");
	const YEAR_NUMBER_GROUP = 1;
	const MONTH_NUMBER_GROUP = 2;
	const DATE_NUMBER_GROUP = 3;
	const HOUR_NUMBER_GROUP = 4;
	const MINUTE_NUMBER_GROUP = 5;
	const SECOND_NUMBER_GROUP = 6;
	const MILLISECOND_NUMBER_GROUP = 7;
	const TZD_HOUR_OFFSET_GROUP = 8;
	const TZD_MINUTE_OFFSET_GROUP = 9;
	class ISOFormatParser extends AbstractParserWithWordBoundaryChecking {
	    innerPattern() {
	        return PATTERN$6;
	    }
	    innerExtract(context, match) {
	        const components = {};
	        components["year"] = parseInt(match[YEAR_NUMBER_GROUP]);
	        components["month"] = parseInt(match[MONTH_NUMBER_GROUP]);
	        components["day"] = parseInt(match[DATE_NUMBER_GROUP]);
	        if (match[HOUR_NUMBER_GROUP] != null) {
	            components["hour"] = parseInt(match[HOUR_NUMBER_GROUP]);
	            components["minute"] = parseInt(match[MINUTE_NUMBER_GROUP]);
	            if (match[SECOND_NUMBER_GROUP] != null) {
	                components["second"] = parseInt(match[SECOND_NUMBER_GROUP]);
	            }
	            if (match[MILLISECOND_NUMBER_GROUP] != null) {
	                components["millisecond"] = parseInt(match[MILLISECOND_NUMBER_GROUP]);
	            }
	            if (match[TZD_HOUR_OFFSET_GROUP] == null) {
	                components["timezoneOffset"] = 0;
	            }
	            else {
	                const hourOffset = parseInt(match[TZD_HOUR_OFFSET_GROUP]);
	                let minuteOffset = 0;
	                if (match[TZD_MINUTE_OFFSET_GROUP] != null) {
	                    minuteOffset = parseInt(match[TZD_MINUTE_OFFSET_GROUP]);
	                }
	                let offset = hourOffset * 60;
	                if (offset < 0) {
	                    offset -= minuteOffset;
	                }
	                else {
	                    offset += minuteOffset;
	                }
	                components["timezoneOffset"] = offset;
	            }
	        }
	        return components;
	    }
	}

	class MergeWeekdayComponentRefiner extends MergingRefiner {
	    mergeResults(textBetween, currentResult, nextResult) {
	        const newResult = nextResult.clone();
	        newResult.index = currentResult.index;
	        newResult.text = currentResult.text + textBetween + newResult.text;
	        newResult.start.assign("weekday", currentResult.start.get("weekday"));
	        if (newResult.end) {
	            newResult.end.assign("weekday", currentResult.start.get("weekday"));
	        }
	        return newResult;
	    }
	    shouldMergeResults(textBetween, currentResult, nextResult) {
	        const weekdayThenNormalDate = currentResult.start.isOnlyWeekdayComponent() &&
	            !currentResult.start.isCertain("hour") &&
	            nextResult.start.isCertain("day");
	        return weekdayThenNormalDate && textBetween.match(/^,?\s*$/) != null;
	    }
	}

	function includeCommonConfiguration(configuration, strictMode = false) {
	    configuration.parsers.unshift(new ISOFormatParser());
	    configuration.refiners.unshift(new MergeWeekdayComponentRefiner());
	    configuration.refiners.unshift(new ExtractTimezoneOffsetRefiner());
	    configuration.refiners.unshift(new OverlapRemovalRefiner());
	    configuration.refiners.push(new ExtractTimezoneAbbrRefiner());
	    configuration.refiners.push(new OverlapRemovalRefiner());
	    configuration.refiners.push(new ForwardDateRefiner());
	    configuration.refiners.push(new UnlikelyFormatFilter(strictMode));
	    return configuration;
	}

	function now(reference) {
	    const targetDate = dayjs_min(reference.instant);
	    const component = new ParsingComponents(reference, {});
	    assignSimilarDate(component, targetDate);
	    assignSimilarTime(component, targetDate);
	    if (reference.timezoneOffset !== null) {
	        component.assign("timezoneOffset", targetDate.utcOffset());
	    }
	    component.addTag("casualReference/now");
	    return component;
	}
	function today(reference) {
	    const targetDate = dayjs_min(reference.instant);
	    const component = new ParsingComponents(reference, {});
	    assignSimilarDate(component, targetDate);
	    implySimilarTime(component, targetDate);
	    component.addTag("casualReference/today");
	    return component;
	}
	function yesterday(reference) {
	    return theDayBefore(reference, 1).addTag("casualReference/yesterday");
	}
	function theDayBefore(reference, numDay) {
	    return theDayAfter(reference, -numDay);
	}
	function tomorrow(reference) {
	    return theDayAfter(reference, 1).addTag("casualReference/tomorrow");
	}
	function theDayAfter(reference, nDays) {
	    let targetDate = dayjs_min(reference.instant);
	    const component = new ParsingComponents(reference, {});
	    targetDate = targetDate.add(nDays, "day");
	    assignSimilarDate(component, targetDate);
	    implySimilarTime(component, targetDate);
	    return component;
	}
	function tonight(reference, implyHour = 22) {
	    const targetDate = dayjs_min(reference.instant);
	    const component = new ParsingComponents(reference, {});
	    assignSimilarDate(component, targetDate);
	    component.imply("hour", implyHour);
	    component.imply("meridiem", Meridiem.PM);
	    component.addTag("casualReference/tonight");
	    return component;
	}
	function evening(reference, implyHour = 20) {
	    const component = new ParsingComponents(reference, {});
	    component.imply("meridiem", Meridiem.PM);
	    component.imply("hour", implyHour);
	    component.addTag("casualReference/evening");
	    return component;
	}
	function midnight(reference) {
	    const component = new ParsingComponents(reference, {});
	    const targetDate = dayjs_min(reference.instant);
	    if (targetDate.hour() > 2) {
	        implyTheNextDay(component, targetDate);
	    }
	    component.assign("hour", 0);
	    component.imply("minute", 0);
	    component.imply("second", 0);
	    component.imply("millisecond", 0);
	    component.addTag("casualReference/midnight");
	    return component;
	}
	function morning(reference, implyHour = 6) {
	    const component = new ParsingComponents(reference, {});
	    component.imply("meridiem", Meridiem.AM);
	    component.imply("hour", implyHour);
	    component.imply("minute", 0);
	    component.imply("second", 0);
	    component.imply("millisecond", 0);
	    component.addTag("casualReference/morning");
	    return component;
	}
	function afternoon(reference, implyHour = 15) {
	    const component = new ParsingComponents(reference, {});
	    component.imply("meridiem", Meridiem.PM);
	    component.imply("hour", implyHour);
	    component.imply("minute", 0);
	    component.imply("second", 0);
	    component.imply("millisecond", 0);
	    component.addTag("casualReference/afternoon");
	    return component;
	}
	function noon(reference) {
	    const component = new ParsingComponents(reference, {});
	    component.imply("meridiem", Meridiem.AM);
	    component.imply("hour", 12);
	    component.imply("minute", 0);
	    component.imply("second", 0);
	    component.imply("millisecond", 0);
	    component.addTag("casualReference/noon");
	    return component;
	}

	const PATTERN$5 = /(now|today|tonight|tomorrow|tmr|tmrw|yesterday|last\s*night)(?=\W|$)/i;
	class ENCasualDateParser extends AbstractParserWithWordBoundaryChecking {
	    innerPattern(context) {
	        return PATTERN$5;
	    }
	    innerExtract(context, match) {
	        let targetDate = dayjs_min(context.refDate);
	        const lowerText = match[0].toLowerCase();
	        let component = context.createParsingComponents();
	        switch (lowerText) {
	            case "now":
	                component = now(context.reference);
	                break;
	            case "today":
	                component = today(context.reference);
	                break;
	            case "yesterday":
	                component = yesterday(context.reference);
	                break;
	            case "tomorrow":
	            case "tmr":
	            case "tmrw":
	                component = tomorrow(context.reference);
	                break;
	            case "tonight":
	                component = tonight(context.reference);
	                break;
	            default:
	                if (lowerText.match(/last\s*night/)) {
	                    if (targetDate.hour() > 6) {
	                        targetDate = targetDate.add(-1, "day");
	                    }
	                    assignSimilarDate(component, targetDate);
	                    component.imply("hour", 0);
	                }
	                break;
	        }
	        component.addTag("parser/ENCasualDateParser");
	        return component;
	    }
	}

	const PATTERN$4 = /(?:this)?\s{0,3}(morning|afternoon|evening|night|midnight|midday|noon)(?=\W|$)/i;
	class ENCasualTimeParser extends AbstractParserWithWordBoundaryChecking {
	    innerPattern() {
	        return PATTERN$4;
	    }
	    innerExtract(context, match) {
	        let component = null;
	        switch (match[1].toLowerCase()) {
	            case "afternoon":
	                component = afternoon(context.reference);
	                break;
	            case "evening":
	            case "night":
	                component = evening(context.reference);
	                break;
	            case "midnight":
	                component = midnight(context.reference);
	                break;
	            case "morning":
	                component = morning(context.reference);
	                break;
	            case "noon":
	            case "midday":
	                component = noon(context.reference);
	                break;
	        }
	        if (component) {
	            component.addTag("parser/ENCasualTimeParser");
	        }
	        return component;
	    }
	}

	function createParsingComponentsAtWeekday(reference, weekday, modifier) {
	    const refDate = reference.getDateWithAdjustedTimezone();
	    const daysToWeekday = getDaysToWeekday(refDate, weekday, modifier);
	    let components = new ParsingComponents(reference);
	    components = addImpliedTimeUnits(components, { "day": daysToWeekday });
	    components.assign("weekday", weekday);
	    return components;
	}
	function getDaysToWeekday(refDate, weekday, modifier) {
	    const refWeekday = refDate.getDay();
	    switch (modifier) {
	        case "this":
	            return getDaysForwardToWeekday(refDate, weekday);
	        case "last":
	            return getBackwardDaysToWeekday(refDate, weekday);
	        case "next":
	            if (refWeekday == Weekday.SUNDAY) {
	                return weekday == Weekday.SUNDAY ? 7 : weekday;
	            }
	            if (refWeekday == Weekday.SATURDAY) {
	                if (weekday == Weekday.SATURDAY)
	                    return 7;
	                if (weekday == Weekday.SUNDAY)
	                    return 8;
	                return 1 + weekday;
	            }
	            if (weekday < refWeekday && weekday != Weekday.SUNDAY) {
	                return getDaysForwardToWeekday(refDate, weekday);
	            }
	            else {
	                return getDaysForwardToWeekday(refDate, weekday) + 7;
	            }
	    }
	    return getDaysToWeekdayClosest(refDate, weekday);
	}
	function getDaysToWeekdayClosest(refDate, weekday) {
	    const backward = getBackwardDaysToWeekday(refDate, weekday);
	    const forward = getDaysForwardToWeekday(refDate, weekday);
	    return forward < -backward ? forward : backward;
	}
	function getDaysForwardToWeekday(refDate, weekday) {
	    const refWeekday = refDate.getDay();
	    let forwardCount = weekday - refWeekday;
	    if (forwardCount < 0) {
	        forwardCount += 7;
	    }
	    return forwardCount;
	}
	function getBackwardDaysToWeekday(refDate, weekday) {
	    const refWeekday = refDate.getDay();
	    let backwardCount = weekday - refWeekday;
	    if (backwardCount >= 0) {
	        backwardCount -= 7;
	    }
	    return backwardCount;
	}

	const PATTERN$3 = new RegExp("(?:(?:\\,|\\(|\\（)\\s*)?" +
	    "(?:on\\s*?)?" +
	    "(?:(this|last|past|next)\\s*)?" +
	    `(${matchAnyPattern(WEEKDAY_DICTIONARY)})` +
	    "(?:\\s*(?:\\,|\\)|\\）))?" +
	    "(?:\\s*(this|last|past|next)\\s*week)?" +
	    "(?=\\W|$)", "i");
	const PREFIX_GROUP = 1;
	const WEEKDAY_GROUP = 2;
	const POSTFIX_GROUP = 3;
	class ENWeekdayParser extends AbstractParserWithWordBoundaryChecking {
	    innerPattern() {
	        return PATTERN$3;
	    }
	    innerExtract(context, match) {
	        const dayOfWeek = match[WEEKDAY_GROUP].toLowerCase();
	        const weekday = WEEKDAY_DICTIONARY[dayOfWeek];
	        const prefix = match[PREFIX_GROUP];
	        const postfix = match[POSTFIX_GROUP];
	        let modifierWord = prefix || postfix;
	        modifierWord = modifierWord || "";
	        modifierWord = modifierWord.toLowerCase();
	        let modifier = null;
	        if (modifierWord == "last" || modifierWord == "past") {
	            modifier = "last";
	        }
	        else if (modifierWord == "next") {
	            modifier = "next";
	        }
	        else if (modifierWord == "this") {
	            modifier = "this";
	        }
	        return createParsingComponentsAtWeekday(context.reference, weekday, modifier);
	    }
	}

	const PATTERN$2 = new RegExp(`(this|last|past|next|after\\s*this)\\s*(${matchAnyPattern(TIME_UNIT_DICTIONARY)})(?=\\s*)` + "(?=\\W|$)", "i");
	const MODIFIER_WORD_GROUP = 1;
	const RELATIVE_WORD_GROUP = 2;
	class ENRelativeDateFormatParser extends AbstractParserWithWordBoundaryChecking {
	    innerPattern() {
	        return PATTERN$2;
	    }
	    innerExtract(context, match) {
	        const modifier = match[MODIFIER_WORD_GROUP].toLowerCase();
	        const unitWord = match[RELATIVE_WORD_GROUP].toLowerCase();
	        const timeunit = TIME_UNIT_DICTIONARY[unitWord];
	        if (modifier == "next" || modifier.startsWith("after")) {
	            const timeUnits = {};
	            timeUnits[timeunit] = 1;
	            return ParsingComponents.createRelativeFromReference(context.reference, timeUnits);
	        }
	        if (modifier == "last" || modifier == "past") {
	            const timeUnits = {};
	            timeUnits[timeunit] = -1;
	            return ParsingComponents.createRelativeFromReference(context.reference, timeUnits);
	        }
	        const components = context.createParsingComponents();
	        let date = dayjs_min(context.reference.instant);
	        if (unitWord.match(/week/i)) {
	            date = date.add(-date.get("d"), "d");
	            components.imply("day", date.date());
	            components.imply("month", date.month() + 1);
	            components.imply("year", date.year());
	        }
	        else if (unitWord.match(/month/i)) {
	            date = date.add(-date.date() + 1, "d");
	            components.imply("day", date.date());
	            components.assign("year", date.year());
	            components.assign("month", date.month() + 1);
	        }
	        else if (unitWord.match(/year/i)) {
	            date = date.add(-date.date() + 1, "d");
	            date = date.add(-date.month(), "month");
	            components.imply("day", date.date());
	            components.imply("month", date.month() + 1);
	            components.assign("year", date.year());
	        }
	        return components;
	    }
	}

	const PATTERN$1 = new RegExp("([^\\d]|^)" +
	    "([0-3]{0,1}[0-9]{1})[\\/\\.\\-]([0-3]{0,1}[0-9]{1})" +
	    "(?:[\\/\\.\\-]([0-9]{4}|[0-9]{2}))?" +
	    "(\\W|$)", "i");
	const OPENING_GROUP = 1;
	const ENDING_GROUP = 5;
	const FIRST_NUMBERS_GROUP = 2;
	const SECOND_NUMBERS_GROUP = 3;
	const YEAR_GROUP = 4;
	class SlashDateFormatParser {
	    constructor(littleEndian) {
	        this.groupNumberMonth = littleEndian ? SECOND_NUMBERS_GROUP : FIRST_NUMBERS_GROUP;
	        this.groupNumberDay = littleEndian ? FIRST_NUMBERS_GROUP : SECOND_NUMBERS_GROUP;
	    }
	    pattern() {
	        return PATTERN$1;
	    }
	    extract(context, match) {
	        if (match[OPENING_GROUP].length == 0 && match.index > 0 && match.index < context.text.length) {
	            const previousChar = context.text[match.index - 1];
	            if (previousChar >= "0" && previousChar <= "9") {
	                return;
	            }
	        }
	        const index = match.index + match[OPENING_GROUP].length;
	        const text = match[0].substr(match[OPENING_GROUP].length, match[0].length - match[OPENING_GROUP].length - match[ENDING_GROUP].length);
	        if (text.match(/^\d\.\d$/) || text.match(/^\d\.\d{1,2}\.\d{1,2}\s*$/)) {
	            return;
	        }
	        if (!match[YEAR_GROUP] && match[0].indexOf("/") < 0) {
	            return;
	        }
	        const result = context.createParsingResult(index, text);
	        let month = parseInt(match[this.groupNumberMonth]);
	        let day = parseInt(match[this.groupNumberDay]);
	        if (month < 1 || month > 12) {
	            if (month > 12) {
	                if (day >= 1 && day <= 12 && month <= 31) {
	                    [day, month] = [month, day];
	                }
	                else {
	                    return null;
	                }
	            }
	        }
	        if (day < 1 || day > 31) {
	            return null;
	        }
	        result.start.assign("day", day);
	        result.start.assign("month", month);
	        if (match[YEAR_GROUP]) {
	            const rawYearNumber = parseInt(match[YEAR_GROUP]);
	            const year = findMostLikelyADYear(rawYearNumber);
	            result.start.assign("year", year);
	        }
	        else {
	            const year = findYearClosestToRef(context.refDate, day, month);
	            result.start.imply("year", year);
	        }
	        return result;
	    }
	}

	const PATTERN = new RegExp(`(this|last|past|next|after|\\+|-)\\s*(${TIME_UNITS_PATTERN})(?=\\W|$)`, "i");
	const PATTERN_NO_ABBR = new RegExp(`(this|last|past|next|after|\\+|-)\\s*(${TIME_UNITS_NO_ABBR_PATTERN})(?=\\W|$)`, "i");
	class ENTimeUnitCasualRelativeFormatParser extends AbstractParserWithWordBoundaryChecking {
	    constructor(allowAbbreviations = true) {
	        super();
	        this.allowAbbreviations = allowAbbreviations;
	    }
	    innerPattern() {
	        return this.allowAbbreviations ? PATTERN : PATTERN_NO_ABBR;
	    }
	    innerExtract(context, match) {
	        const prefix = match[1].toLowerCase();
	        let timeUnits = parseTimeUnits(match[2]);
	        switch (prefix) {
	            case "last":
	            case "past":
	            case "-":
	                timeUnits = reverseTimeUnits(timeUnits);
	                break;
	        }
	        return ParsingComponents.createRelativeFromReference(context.reference, timeUnits);
	    }
	}

	function IsPositiveFollowingReference(result) {
	    return result.text.match(/^[+-]/i) != null;
	}
	function IsNegativeFollowingReference(result) {
	    return result.text.match(/^-/i) != null;
	}
	class ENMergeRelativeAfterDateRefiner extends MergingRefiner {
	    shouldMergeResults(textBetween, currentResult, nextResult) {
	        if (!textBetween.match(/^\s*$/i)) {
	            return false;
	        }
	        return IsPositiveFollowingReference(nextResult) || IsNegativeFollowingReference(nextResult);
	    }
	    mergeResults(textBetween, currentResult, nextResult, context) {
	        let timeUnits = parseTimeUnits(nextResult.text);
	        if (IsNegativeFollowingReference(nextResult)) {
	            timeUnits = reverseTimeUnits(timeUnits);
	        }
	        const components = ParsingComponents.createRelativeFromReference(new ReferenceWithTimezone(currentResult.start.date()), timeUnits);
	        return new ParsingResult(currentResult.reference, currentResult.index, `${currentResult.text}${textBetween}${nextResult.text}`, components);
	    }
	}

	function hasImpliedEarlierReferenceDate(result) {
	    return result.text.match(/\s+(before|from)$/i) != null;
	}
	function hasImpliedLaterReferenceDate(result) {
	    return result.text.match(/\s+(after|since)$/i) != null;
	}
	class ENMergeRelativeFollowByDateRefiner extends MergingRefiner {
	    patternBetween() {
	        return /^\s*$/i;
	    }
	    shouldMergeResults(textBetween, currentResult, nextResult) {
	        if (!textBetween.match(this.patternBetween())) {
	            return false;
	        }
	        if (!hasImpliedEarlierReferenceDate(currentResult) && !hasImpliedLaterReferenceDate(currentResult)) {
	            return false;
	        }
	        return !!nextResult.start.get("day") && !!nextResult.start.get("month") && !!nextResult.start.get("year");
	    }
	    mergeResults(textBetween, currentResult, nextResult) {
	        let timeUnits = parseTimeUnits(currentResult.text);
	        if (hasImpliedEarlierReferenceDate(currentResult)) {
	            timeUnits = reverseTimeUnits(timeUnits);
	        }
	        const components = ParsingComponents.createRelativeFromReference(new ReferenceWithTimezone(nextResult.start.date()), timeUnits);
	        return new ParsingResult(nextResult.reference, currentResult.index, `${currentResult.text}${textBetween}${nextResult.text}`, components);
	    }
	}

	class ENDefaultConfiguration {
	    createCasualConfiguration(littleEndian = false) {
	        const option = this.createConfiguration(false, littleEndian);
	        option.parsers.push(new ENCasualDateParser());
	        option.parsers.push(new ENCasualTimeParser());
	        option.parsers.push(new ENMonthNameParser());
	        option.parsers.push(new ENRelativeDateFormatParser());
	        option.parsers.push(new ENTimeUnitCasualRelativeFormatParser());
	        return option;
	    }
	    createConfiguration(strictMode = true, littleEndian = false) {
	        const options = includeCommonConfiguration({
	            parsers: [
	                new SlashDateFormatParser(littleEndian),
	                new ENTimeUnitWithinFormatParser(strictMode),
	                new ENMonthNameLittleEndianParser(),
	                new ENMonthNameMiddleEndianParser(littleEndian),
	                new ENWeekdayParser(),
	                new ENCasualYearMonthDayParser(),
	                new ENSlashMonthFormatParser(),
	                new ENTimeExpressionParser(strictMode),
	                new ENTimeUnitAgoFormatParser(strictMode),
	                new ENTimeUnitLaterFormatParser(strictMode),
	            ],
	            refiners: [new ENMergeDateTimeRefiner()],
	        }, strictMode);
	        options.refiners.unshift(new ENMergeRelativeFollowByDateRefiner());
	        options.refiners.unshift(new ENMergeRelativeAfterDateRefiner());
	        options.refiners.unshift(new OverlapRemovalRefiner());
	        options.refiners.push(new ENMergeDateTimeRefiner());
	        options.refiners.push(new ENMergeDateRangeRefiner());
	        return options;
	    }
	}

	class Chrono {
	    constructor(configuration) {
	        this.defaultConfig = new ENDefaultConfiguration();
	        configuration = configuration || this.defaultConfig.createCasualConfiguration();
	        this.parsers = [...configuration.parsers];
	        this.refiners = [...configuration.refiners];
	    }
	    clone() {
	        return new Chrono({
	            parsers: [...this.parsers],
	            refiners: [...this.refiners],
	        });
	    }
	    parseDate(text, referenceDate, option) {
	        const results = this.parse(text, referenceDate, option);
	        return results.length > 0 ? results[0].start.date() : null;
	    }
	    parse(text, referenceDate, option) {
	        const context = new ParsingContext(text, referenceDate, option);
	        let results = [];
	        this.parsers.forEach((parser) => {
	            const parsedResults = Chrono.executeParser(context, parser);
	            results = results.concat(parsedResults);
	        });
	        results.sort((a, b) => {
	            return a.index - b.index;
	        });
	        this.refiners.forEach(function (refiner) {
	            results = refiner.refine(context, results);
	        });
	        return results;
	    }
	    static executeParser(context, parser) {
	        const results = [];
	        const pattern = parser.pattern(context);
	        const originalText = context.text;
	        let remainingText = context.text;
	        let match = pattern.exec(remainingText);
	        while (match) {
	            const index = match.index + originalText.length - remainingText.length;
	            match.index = index;
	            const result = parser.extract(context, match);
	            if (!result) {
	                remainingText = originalText.substring(match.index + 1);
	                match = pattern.exec(remainingText);
	                continue;
	            }
	            let parsedResult = null;
	            if (result instanceof ParsingResult) {
	                parsedResult = result;
	            }
	            else if (result instanceof ParsingComponents) {
	                parsedResult = context.createParsingResult(match.index, match[0]);
	                parsedResult.start = result;
	            }
	            else {
	                parsedResult = context.createParsingResult(match.index, match[0], result);
	            }
	            const parsedIndex = parsedResult.index;
	            const parsedText = parsedResult.text;
	            context.debug(() => console.log(`${parser.constructor.name} extracted (at index=${parsedIndex}) '${parsedText}'`));
	            results.push(parsedResult);
	            remainingText = originalText.substring(parsedIndex + parsedText.length);
	            match = pattern.exec(remainingText);
	        }
	        return results;
	    }
	}
	class ParsingContext {
	    constructor(text, refDate, option) {
	        this.text = text;
	        this.reference = new ReferenceWithTimezone(refDate);
	        this.option = option ?? {};
	        this.refDate = this.reference.instant;
	    }
	    createParsingComponents(components) {
	        if (components instanceof ParsingComponents) {
	            return components;
	        }
	        return new ParsingComponents(this.reference, components);
	    }
	    createParsingResult(index, textOrEndIndex, startComponents, endComponents) {
	        const text = typeof textOrEndIndex === "string" ? textOrEndIndex : this.text.substring(index, textOrEndIndex);
	        const start = startComponents ? this.createParsingComponents(startComponents) : null;
	        const end = endComponents ? this.createParsingComponents(endComponents) : null;
	        return new ParsingResult(this.reference, index, text, start, end);
	    }
	    debug(block) {
	        if (this.option.debug) {
	            if (this.option.debug instanceof Function) {
	                this.option.debug(block);
	            }
	            else {
	                const handler = this.option.debug;
	                handler.debug(block);
	            }
	        }
	    }
	}

	const configuration = new ENDefaultConfiguration();
	const casual$1 = new Chrono(configuration.createCasualConfiguration(false));
	new Chrono(configuration.createConfiguration(true, false));
	new Chrono(configuration.createCasualConfiguration(true));

	const casual = casual$1;

	// Natural language event parser — the single source of truth for turning text
	// like "Lunch with Sam Friday 1pm l(Cafe Rio) @work" into a calendar event.
	//
	// Design notes
	// - Special tokens (d(), l(), @calendar, recurrence, duration, "all day") are
	//   pulled out BEFORE date parsing, so e.g. a time inside d(...) can never be
	//   mistaken for the event time.
	// - Extracted text is replaced with spaces of equal length, so every match
	//   keeps its position in the original input. That lets the popup highlight
	//   exactly which words were understood.
	// - Everything is computed in local time against an injectable `now`, which
	//   keeps the tests deterministic.


	const DAY_MS = 24 * 60 * 60 * 1000;
	const DEFAULT_DURATION_MIN = 60;
	const CALENDAR_BASE_URL = 'https://calendar.google.com/calendar/render';

	// ---------------------------------------------------------------------------
	// chrono setup
	// ---------------------------------------------------------------------------

	// Adds support for "on the 1st", "the 15th" (day of month without a month).
	function buildChrono() {
	  const custom = casual.clone();
	  custom.parsers.push({
	    pattern: () => /\b(?:on\s+)?the\s+(\d{1,2})(?:st|nd|rd|th)\b(?!\s+(?:of\s+)?[a-z]{3})/i,
	    extract: (context, match) => {
	      const day = parseInt(match[1], 10);
	      if (day < 1 || day > 31) return null;
	      const ref = context.refDate;
	      let month = ref.getMonth();
	      let year = ref.getFullYear();
	      if (day < ref.getDate()) {
	        month += 1;
	        if (month > 11) { month = 0; year += 1; }
	      }
	      return { day, month: month + 1, year };
	    }
	  });
	  return custom;
	}

	const parser = buildChrono();

	// ---------------------------------------------------------------------------
	// Token extraction helpers
	// ---------------------------------------------------------------------------

	const WEEKDAY_PATTERN = '(?:mon(?:day)?|tue(?:s(?:day)?)?|wed(?:nesday)?|thu(?:r(?:s(?:day)?)?)?|fri(?:day)?|sat(?:urday)?|sun(?:day)?)s?';
	const WEEKDAY_CODES = { mo: 'MO', tu: 'TU', we: 'WE', th: 'TH', fr: 'FR', sa: 'SA', su: 'SU' };
	const WEEKDAY_ORDER = ['SU', 'MO', 'TU', 'WE', 'TH', 'FR', 'SA'];
	const WEEKDAY_SHORT = { SU: 'Sun', MO: 'Mon', TU: 'Tue', WE: 'Wed', TH: 'Thu', FR: 'Fri', SA: 'Sat' };

	const NUMBER_WORDS = {
	  a: 1, an: 1, one: 1, two: 2, three: 3, four: 4, five: 5, six: 6,
	  seven: 7, eight: 8, nine: 9, ten: 10, eleven: 11, twelve: 12, other: 2
	};

	function toNumber(word) {
	  if (word == null) return 1;
	  const w = String(word).trim().toLowerCase();
	  if (w in NUMBER_WORDS) return NUMBER_WORDS[w];
	  const n = parseFloat(w);
	  return Number.isFinite(n) ? n : 1;
	}

	// Replace [start, end) with spaces so positions stay aligned with the input.
	function mask(text, start, end) {
	  return text.slice(0, start) + ' '.repeat(end - start) + text.slice(end);
	}

	// Finds `d(...)` / `l(...)` at a word boundary, with balanced parentheses.
	// An unclosed token runs to the end of the text (useful while typing).
	function extractParenToken(text, letter) {
	  const re = new RegExp(`(^|[\\s,;])(${letter})\\(`, 'i');
	  const m = re.exec(text);
	  if (!m) return null;
	  const start = m.index + m[1].length;
	  const contentStart = start + 2;
	  let depth = 1;
	  let i = contentStart;
	  for (; i < text.length; i++) {
	    if (text[i] === '(') depth++;
	    else if (text[i] === ')') {
	      depth--;
	      if (depth === 0) break;
	    }
	  }
	  const closed = i < text.length;
	  const end = closed ? i + 1 : text.length;
	  const value = text.slice(contentStart, closed ? i : text.length).trim();
	  return { start, end, value };
	}

	function extractCalendar(text) {
	  const re = /(^|\s)@([a-z0-9]+)\b/gi;
	  const found = [];
	  let m;
	  while ((m = re.exec(text)) !== null) {
	    const start = m.index + m[1].length;
	    found.push({ start, end: start + 1 + m[2].length, nickname: '@' + m[2].toLowerCase() });
	  }
	  return found;
	}

	function weekdayCodesIn(text) {
	  const re = new RegExp(`\\b${WEEKDAY_PATTERN}\\b`, 'gi');
	  const codes = [];
	  let m;
	  while ((m = re.exec(text)) !== null) {
	    const code = WEEKDAY_CODES[m[0].slice(0, 2).toLowerCase()];
	    if (code && !codes.includes(code)) codes.push(code);
	  }
	  return codes.sort((a, b) => WEEKDAY_ORDER.indexOf(a) - WEEKDAY_ORDER.indexOf(b));
	}

	const RECURRENCE_RULES = [
	  {
	    // every weekday / every weekend
	    re: /\bevery\s+(week\s*day|week\s*end)s?\b/i,
	    build: (m) => ({
	      freq: 'WEEKLY',
	      interval: 1,
	      byday: /end/i.test(m[1]) ? ['SA', 'SU'] : ['MO', 'TU', 'WE', 'TH', 'FR']
	    })
	  },
	  {
	    // every Monday, every other Friday, every Mon and Wed, every tue/thu
	    re: new RegExp(`\\bevery\\s+(other\\s+)?(${WEEKDAY_PATTERN}(?:\\s*(?:,|/|&|\\band\\b|\\bor\\b)?\\s*${WEEKDAY_PATTERN})*)\\b`, 'i'),
	    build: (m) => ({ freq: 'WEEKLY', interval: m[1] ? 2 : 1, byday: weekdayCodesIn(m[2]) })
	  },
	  {
	    // every day, every 2 weeks, every other month, every three years
	    re: /\bevery\s+(?:(\d+|other|one|two|three|four|five|six|seven|eight|nine|ten|eleven|twelve)\s+)?(day|week|fortnight|month|quarter|year)s?\b/i,
	    build: (m) => {
	      const unit = m[2].toLowerCase();
	      const n = toNumber(m[1]);
	      if (unit === 'day') return { freq: 'DAILY', interval: n };
	      if (unit === 'week') return { freq: 'WEEKLY', interval: n };
	      if (unit === 'fortnight') return { freq: 'WEEKLY', interval: 2 * n };
	      if (unit === 'month') return { freq: 'MONTHLY', interval: n };
	      if (unit === 'quarter') return { freq: 'MONTHLY', interval: 3 * n };
	      return { freq: 'YEARLY', interval: n };
	    }
	  },
	  {
	    re: /\beveryday\b/i,
	    build: () => ({ freq: 'DAILY', interval: 1 })
	  },
	  {
	    // Bare adverbs only at the very end ("Water plants 9am daily"), so a
	    // title like "Weekly review" keeps its first word.
	    re: /\b(daily|weekly|biweekly|fortnightly|monthly|quarterly|yearly|annually)\s*$/i,
	    build: (m) => {
	      const w = m[1].toLowerCase();
	      if (w === 'daily') return { freq: 'DAILY', interval: 1 };
	      if (w === 'weekly') return { freq: 'WEEKLY', interval: 1 };
	      if (w === 'biweekly' || w === 'fortnightly') return { freq: 'WEEKLY', interval: 2 };
	      if (w === 'monthly') return { freq: 'MONTHLY', interval: 1 };
	      if (w === 'quarterly') return { freq: 'MONTHLY', interval: 3 };
	      return { freq: 'YEARLY', interval: 1 };
	    }
	  }
	];

	function extractRecurrence(text) {
	  let best = null;
	  for (const rule of RECURRENCE_RULES) {
	    const m = rule.re.exec(text);
	    if (m && (!best || m.index < best.start)) {
	      const rec = rule.build(m);
	      if (rec.byday && rec.byday.length === 0) continue;
	      rec.interval = Math.max(1, Math.round(rec.interval));
	      best = { start: m.index, end: m.index + m[0].length, recurrence: rec };
	    }
	  }
	  return best;
	}

	const DURATION_RULES = [
	  {
	    re: /\bfor\s+(?:half\s+an?\s+hour|30\s*mins?)\b/i,
	    minutes: () => 30
	  },
	  {
	    re: /\bfor\s+an?\s+hour\s+and\s+a\s+half\b/i,
	    minutes: () => 90
	  },
	  {
	    // for 2 hours, for 1.5h, for an hour, for 1h30m, for 2 hrs and 15 mins
	    re: /\bfor\s+(\d+(?:\.\d+)?|an?|one|two|three|four|five|six|seven|eight|nine|ten|eleven|twelve)\s*(?:hours?|hrs?|h)(?![a-z])(?:\s*(?:and\s+)?(\d+)\s*(?:minutes?|mins?|m)\b)?/i,
	    minutes: (m) => Math.round(toNumber(m[1]) * 60) + (m[2] ? parseInt(m[2], 10) : 0)
	  },
	  {
	    re: /\bfor\s+(\d+)\s*(?:minutes?|mins?|m)\b/i,
	    minutes: (m) => parseInt(m[1], 10)
	  }
	];

	function extractDuration(text) {
	  for (const rule of DURATION_RULES) {
	    const m = rule.re.exec(text);
	    if (m) {
	      const minutes = rule.minutes(m);
	      if (minutes > 0) return { start: m.index, end: m.index + m[0].length, minutes };
	    }
	  }
	  return null;
	}

	// ---------------------------------------------------------------------------
	// Date helpers
	// ---------------------------------------------------------------------------

	const FUZZY_TIME_HOURS = [
	  [/\bnoon\b/i, 12],
	  [/\bmidnight\b/i, 0],
	  [/\bmorning\b/i, 9],
	  [/\bafternoon\b/i, 14],
	  [/\b(?:evening|tonight)\b/i, 19],
	  [/\bnight\b/i, 20]
	];

	const RELATIVE_DAY_WORDS = /\b(today|tomorrow|tonight|yesterday|week|month|year|weekend)\b/i;

	function fuzzyHour(text) {
	  for (const [re, hour] of FUZZY_TIME_HOURS) {
	    if (re.test(text)) return hour;
	  }
	  return null;
	}

	function hasTime(result) {
	  return result.start.isCertain('hour') || fuzzyHour(result.text) !== null;
	}

	function hasDate(result) {
	  const s = result.start;
	  return s.isCertain('day') || s.isCertain('weekday') || s.isCertain('month') ||
	    RELATIVE_DAY_WORDS.test(result.text) || !hasTime(result);
	}

	function startOfDay(d) {
	  return new Date(d.getFullYear(), d.getMonth(), d.getDate());
	}

	function addDays(d, n) {
	  const r = new Date(d);
	  r.setDate(r.getDate() + n);
	  return r;
	}

	function withTime(day, hours, minutes) {
	  return new Date(day.getFullYear(), day.getMonth(), day.getDate(), hours, minutes, 0, 0);
	}

	// Hour for a result, fixing chrono's choices for vague and AM/PM-less times:
	// "at 1" / "2:30" mean afternoon, not 1am; "tonight" means 7pm, not 10pm.
	function resolveHour(component, text) {
	  let hour = component.get('hour');
	  const minute = component.get('minute') || 0;
	  if (!component.isCertain('hour')) {
	    const fuzzy = fuzzyHour(text);
	    if (fuzzy !== null) hour = fuzzy;
	  } else if (!component.isCertain('meridiem') && hour >= 1 && hour <= 7) {
	    hour += 12;
	  }
	  return { hour, minute };
	}

	function formatGoogleDate(d, allDay) {
	  const p = (n) => String(n).padStart(2, '0');
	  const date = `${d.getFullYear()}${p(d.getMonth() + 1)}${p(d.getDate())}`;
	  if (allDay) return date;
	  return `${date}T${p(d.getHours())}${p(d.getMinutes())}${p(d.getSeconds())}`;
	}

	// ---------------------------------------------------------------------------
	// Main parse
	// ---------------------------------------------------------------------------

	/**
	 * Parse one event's text.
	 * @param {string} text
	 * @param {{ now?: Date }} [options]
	 * @returns {{
	 *   title: string, start: Date, end: Date, allDay: boolean,
	 *   recurrence: null | { freq: string, interval: number, byday?: string[] },
	 *   rrule: string | null, details: string, location: string,
	 *   calendar: string | null, hasDate: boolean,
	 *   spans: Array<{ kind: string, start: number, end: number }>,
	 *   warnings: string[]
	 * }}
	 */
	function parseEvent(text, options = {}) {
	  const now = options.now ? new Date(options.now) : new Date();
	  const original = String(text ?? '');
	  if (!original.trim()) {
	    throw new Error('Type an event, like "Lunch tomorrow 1pm"');
	  }

	  let work = original;
	  const spans = [];
	  const warnings = [];

	  // 1. Explicit tokens: d(details), l(location), @calendar
	  let details = '';
	  const detailToken = extractParenToken(work, 'd');
	  if (detailToken) {
	    details = detailToken.value;
	    spans.push({ kind: 'details', start: detailToken.start, end: detailToken.end });
	    work = mask(work, detailToken.start, detailToken.end);
	  }

	  let location = '';
	  const locationToken = extractParenToken(work, 'l');
	  if (locationToken) {
	    location = locationToken.value;
	    spans.push({ kind: 'location', start: locationToken.start, end: locationToken.end });
	    work = mask(work, locationToken.start, locationToken.end);
	  }

	  let calendar = null;
	  for (const c of extractCalendar(work)) {
	    if (!calendar) calendar = c.nickname;
	    spans.push({ kind: 'calendar', start: c.start, end: c.end });
	    work = mask(work, c.start, c.end);
	  }

	  // 2. Recurrence, duration, "all day"
	  let recurrence = null;
	  const recurrenceToken = extractRecurrence(work);
	  if (recurrenceToken) {
	    recurrence = recurrenceToken.recurrence;
	    spans.push({ kind: 'recurrence', start: recurrenceToken.start, end: recurrenceToken.end });
	    work = mask(work, recurrenceToken.start, recurrenceToken.end);
	  }

	  let durationMinutes = null;
	  const durationToken = extractDuration(work);
	  if (durationToken) {
	    durationMinutes = durationToken.minutes;
	    spans.push({ kind: 'duration', start: durationToken.start, end: durationToken.end });
	    work = mask(work, durationToken.start, durationToken.end);
	  }

	  let explicitAllDay = false;
	  const allDayMatch = /\ball[\s-]?day\b/i.exec(work);
	  if (allDayMatch) {
	    explicitAllDay = true;
	    spans.push({ kind: 'date', start: allDayMatch.index, end: allDayMatch.index + allDayMatch[0].length });
	    work = mask(work, allDayMatch.index, allDayMatch.index + allDayMatch[0].length);
	  }

	  // 3. Dates and times. "9/1-9/10" confuses chrono; an en dash (same length,
	  //    so positions don't shift) makes it a proper range.
	  const chronoText = work.replace(
	    /(\d{1,2}\/\d{1,2}(?:\/\d{2,4})?)-(\d{1,2}\/\d{1,2}(?:\/\d{2,4})?)/g,
	    '$1\u2013$2'
	  );
	  const results = parser.parse(chronoText, now, { forwardDate: true });

	  let dateSource = null;   // result that tells us the day
	  let timeSource = null;   // result that tells us the time of day
	  let rangeEndDate = null; // end day of a multi-day range ("9/1 to 9/10")
	  const used = [];

	  for (const r of results) {
	    const rHasTime = hasTime(r);
	    const rHasDate = hasDate(r);
	    if (used.length === 0) {
	      used.push(r);
	      if (rHasDate) dateSource = r;
	      if (rHasTime) timeSource = r;
	      continue;
	    }
	    // Merge a separate time into a date-only match ("Monday team sync 9am")
	    if (!timeSource && rHasTime && !(r.start.isCertain('day') || r.start.isCertain('weekday'))) {
	      timeSource = r;
	      used.push(r);
	      continue;
	    }
	    // Merge a separate date into a time-only match ("9am standup tomorrow")
	    if (!dateSource && rHasDate && !rHasTime) {
	      dateSource = r;
	      used.push(r);
	      continue;
	    }
	    // Two plain dates next to each other form a range ("9/1 9/10")
	    const prev = used[used.length - 1];
	    const gap = chronoText.slice(prev.index + prev.text.length, r.index);
	    if (dateSource && !timeSource && !dateSource.end && rHasDate && !rHasTime &&
	        /^\s*(?:-|\u2013|to|through|thru|until|till)?\s*$/i.test(gap)) {
	      rangeEndDate = startOfDay(r.start.date());
	      used.push(r);
	    }
	  }

	  for (const r of used) {
	    spans.push({ kind: 'date', start: r.index, end: r.index + r.text.length });
	  }

	  const timed = !explicitAllDay && (timeSource !== null || durationMinutes !== null);
	  let start;
	  let end;

	  // Day of the event
	  let day;
	  if (dateSource) {
	    day = startOfDay(dateSource.start.date());
	  } else {
	    day = startOfDay(now);
	  }

	  if (timed) {
	    let hour;
	    let minute;
	    if (timeSource) {
	      ({ hour, minute } = resolveHour(timeSource.start, timeSource.text));
	      // Relative times like "in 30 minutes" carry their own exact date.
	      if (timeSource === dateSource && timeSource.start.isCertain('day') &&
	          timeSource.start.isCertain('hour') && timeSource.start.isCertain('minute') &&
	          /\b(in|ago|from now|later)\b/i.test(timeSource.text)) {
	        day = startOfDay(timeSource.start.date());
	      }
	    } else {
	      // Duration but no time: start at the next quarter hour today, or 9am.
	      if (day.getTime() === startOfDay(now).getTime()) {
	        const next = new Date(now);
	        next.setSeconds(0, 0);
	        next.setMinutes(Math.ceil((next.getMinutes() + 1) / 15) * 15);
	        hour = next.getHours();
	        minute = next.getMinutes();
	        day = startOfDay(next);
	      } else {
	        hour = 9;
	        minute = 0;
	      }
	    }
	    start = withTime(day, hour, minute);

	    // A bare time that has already passed today means tomorrow.
	    if (!dateSource && start < now) {
	      start = addDays(start, 1);
	      day = startOfDay(start);
	    }
	  } else {
	    start = day;
	  }

	  // Weekly rules with specific days: start on the first matching day.
	  if (recurrence && recurrence.byday && recurrence.byday.length) {
	    let candidate = startOfDay(start);
	    const explicitDay = dateSource && dateSource.start.isCertain('day');
	    if (!explicitDay && timed && candidate.getTime() === startOfDay(now).getTime() && start < now) {
	      candidate = addDays(candidate, 1);
	    }
	    for (let i = 0; i < 7; i++) {
	      const code = WEEKDAY_ORDER[addDays(candidate, i).getDay()];
	      if (recurrence.byday.includes(code)) {
	        candidate = addDays(candidate, i);
	        break;
	      }
	    }
	    start = timed ? withTime(candidate, start.getHours(), start.getMinutes()) : candidate;
	  }

	  // End
	  if (timed) {
	    const endComponent = timeSource && timeSource.end;
	    if (endComponent && endComponent.isCertain('hour')) {
	      let endHour = endComponent.get('hour');
	      const endMinute = endComponent.get('minute') || 0;
	      if (!endComponent.isCertain('meridiem') && endHour < 12 &&
	          withTime(start, endHour, endMinute) <= start) {
	        endHour += 12;
	      }
	      end = withTime(start, endHour, endMinute);
	      if (end <= start) end = addDays(end, 1);
	    } else {
	      end = new Date(start.getTime() + (durationMinutes || DEFAULT_DURATION_MIN) * 60 * 1000);
	    }
	  } else {
	    let lastDay = rangeEndDate;
	    if (!lastDay && dateSource && dateSource.end) {
	      lastDay = startOfDay(dateSource.end.date());
	    }
	    if (lastDay && lastDay >= start) {
	      end = addDays(lastDay, 1); // Google all-day end dates are exclusive
	    } else {
	      end = addDays(start, 1);
	    }
	  }

	  // 4. Title = whatever wasn't recognised, minus dangling connector words.
	  let title = buildTitle(original, spans);
	  // "Every Monday team sync" -> "Team sync": keep the user's capitalisation.
	  const firstChar = original.trimStart()[0] || '';
	  if (title && firstChar !== firstChar.toLowerCase() && title[0] === title[0].toLowerCase()) {
	    title = title[0].toUpperCase() + title.slice(1);
	  }

	  const hasDateInfo = used.length > 0 || explicitAllDay || durationMinutes !== null ||
	    !!(recurrence && recurrence.byday);
	  if (!hasDateInfo) {
	    warnings.push('No date found, so this is all day today');
	  }
	  if (!title) {
	    warnings.push('No title yet');
	  }

	  return {
	    title,
	    start,
	    end,
	    allDay: !timed,
	    recurrence,
	    rrule: recurrence ? toRRule(recurrence) : null,
	    details,
	    location,
	    calendar,
	    hasDate: hasDateInfo,
	    spans: spans.sort((a, b) => a.start - b.start),
	    warnings
	  };
	}

	const CONNECTOR_BEFORE = /\b(?:at|on|from|starting|beginning|by|due|this|next)\s*$/i;

	function buildTitle(original, spans) {
	  const sorted = [...spans].sort((a, b) => a.start - b.start);
	  let out = '';
	  let cursor = 0;
	  for (const span of sorted) {
	    if (span.start < cursor) {
	      cursor = Math.max(cursor, span.end);
	      continue;
	    }
	    let piece = original.slice(cursor, span.start);
	    // Drop a connector like "at" / "on" that only introduced the removed text.
	    if (span.kind === 'date' || span.kind === 'recurrence') {
	      piece = piece.replace(CONNECTOR_BEFORE, '');
	    }
	    out += piece + ' ';
	    cursor = span.end;
	  }
	  out += original.slice(cursor);
	  return out
	    .replace(/\s+/g, ' ')
	    .replace(/\s+([,.!?])/g, '$1')
	    .replace(/^[\s,;:\-\u2013]+|[\s,;:\-\u2013]+$/g, '')
	    .trim();
	}

	function toRRule(recurrence) {
	  let rule = `RRULE:FREQ=${recurrence.freq};INTERVAL=${recurrence.interval}`;
	  if (recurrence.byday && recurrence.byday.length) {
	    rule += `;BYDAY=${recurrence.byday.join(',')}`;
	  }
	  return rule;
	}

	// ---------------------------------------------------------------------------
	// Multiple events
	// ---------------------------------------------------------------------------

	/** Split on ';' that are not inside parentheses. Keeps each piece's offset. */
	function splitSegments(text) {
	  const segments = [];
	  let depth = 0;
	  let start = 0;
	  const input = String(text ?? '');
	  for (let i = 0; i <= input.length; i++) {
	    const ch = input[i];
	    if (ch === '(') depth++;
	    else if (ch === ')') depth = Math.max(0, depth - 1);
	    if (i === input.length || (ch === ';' && depth === 0)) {
	      const raw = input.slice(start, i);
	      const lead = raw.length - raw.trimStart().length;
	      const trimmed = raw.trim();
	      if (trimmed) segments.push({ text: trimmed, offset: start + lead });
	      start = i + 1;
	    }
	  }
	  return segments;
	}

	/**
	 * Parse everything the user typed. Each entry is either a parsed event or an
	 * error, so callers can show problems per event instead of dropping them.
	 * @param {string} text
	 * @param {{ now?: Date, calendars?: Record<string,string> }} [options]
	 */
	function parseInput(text, options = {}) {
	  const calendars = normalizeCalendars(options.calendars);
	  return splitSegments(text).map(({ text: segment, offset }) => {
	    try {
	      const event = parseEvent(segment, options);
	      let calendarId = null;
	      if (event.calendar) {
	        calendarId = calendars[event.calendar] || null;
	        if (!calendarId && options.calendars) {
	          return {
	            ok: false,
	            text: segment,
	            offset,
	            event,
	            error: `Unknown calendar ${event.calendar}. Add it in Settings.`
	          };
	        }
	      }
	      return { ok: true, text: segment, offset, event, calendarId };
	    } catch (error) {
	      return { ok: false, text: segment, offset, event: null, error: error.message };
	    }
	  });
	}

	function normalizeCalendars(calendars) {
	  const out = {};
	  for (const [nick, id] of Object.entries(calendars || {})) {
	    out[nick.toLowerCase()] = id;
	  }
	  return out;
	}

	// ---------------------------------------------------------------------------
	// Output: Google Calendar URLs and human-readable descriptions
	// ---------------------------------------------------------------------------

	function googleDates(event) {
	  return `${formatGoogleDate(event.start, event.allDay)}/${formatGoogleDate(event.end, event.allDay)}`;
	}

	function localTimeZone() {
	  try {
	    return Intl.DateTimeFormat().resolvedOptions().timeZone || '';
	  } catch {
	    return '';
	  }
	}

	function buildEventUrl(event, { calendarId } = {}) {
	  const params = new URLSearchParams();
	  params.set('action', 'TEMPLATE');
	  params.set('text', event.title);
	  params.set('dates', googleDates(event));
	  if (event.details) params.set('details', event.details);
	  if (event.location) params.set('location', event.location);
	  if (event.rrule) params.set('recur', event.rrule);
	  if (!event.allDay) {
	    const tz = localTimeZone();
	    if (tz) params.set('ctz', tz);
	  }
	  if (calendarId) params.set('src', calendarId);
	  return `${CALENDAR_BASE_URL}?${params}`;
	}

	function sameDay(a, b) {
	  return a.getFullYear() === b.getFullYear() && a.getMonth() === b.getMonth() && a.getDate() === b.getDate();
	}

	function formatDay(d, now) {
	  const today = startOfDay(now);
	  const diff = Math.round((startOfDay(d) - today) / DAY_MS);
	  const dateLabel = d.toLocaleDateString(undefined, {
	    weekday: 'short',
	    month: 'short',
	    day: 'numeric',
	    ...(d.getFullYear() !== now.getFullYear() ? { year: 'numeric' } : {})
	  });
	  if (diff === 0) return `Today, ${dateLabel}`;
	  if (diff === 1) return `Tomorrow, ${dateLabel}`;
	  if (diff === -1) return `Yesterday, ${dateLabel}`;
	  return dateLabel;
	}

	function formatTime(d) {
	  return d.toLocaleTimeString(undefined, { hour: 'numeric', minute: '2-digit' });
	}

	/** e.g. "Tomorrow, Sun, Dec 20 · 2:00 PM – 3:00 PM" or "Tue, Sep 1 – Thu, Sep 10 · All day" */
	function describeWhen(event, now = new Date()) {
	  if (event.allDay) {
	    const lastDay = addDays(event.end, -1);
	    if (sameDay(event.start, lastDay)) {
	      return `${formatDay(event.start, now)} · All day`;
	    }
	    return `${formatDay(event.start, now)} – ${formatDay(lastDay, now)} · All day`;
	  }
	  if (sameDay(event.start, event.end)) {
	    return `${formatDay(event.start, now)} · ${formatTime(event.start)} – ${formatTime(event.end)}`;
	  }
	  return `${formatDay(event.start, now)} ${formatTime(event.start)} – ${formatDay(event.end, now)} ${formatTime(event.end)}`;
	}

	/** e.g. "Every week on Mon, Wed", "Every 2 weeks", "Every weekday" */
	function describeRecurrence(recurrence) {
	  if (!recurrence) return '';
	  const { freq, interval, byday } = recurrence;
	  const unit = { DAILY: 'day', WEEKLY: 'week', MONTHLY: 'month', YEARLY: 'year' }[freq];
	  if (byday && byday.length) {
	    const key = byday.join(',');
	    if (interval === 1 && key === 'MO,TU,WE,TH,FR') return 'Every weekday (Mon–Fri)';
	    if (interval === 1 && key === 'SU,SA') return 'Every weekend';
	    const days = byday.map((c) => WEEKDAY_SHORT[c]).join(', ');
	    return interval === 1 ? `Every week on ${days}` : `Every ${interval} weeks on ${days}`;
	  }
	  return interval === 1 ? `Every ${unit}` : `Every ${interval} ${unit}s`;
	}

	// Shared utilities for both popup and content script


	// Chrome storage operations with error handling
	const ChromeStorage = {
	  // Get saved calendars with error handling
	  async getSavedCalendars() {
	    try {
	      const storage = await chrome.storage.sync.get('savedCalendars');
	      return storage.savedCalendars || {};
	    } catch (error) {
	      console.error('Error loading saved calendars:', error);
	      throw new Error('Error loading saved calendars. The settings may not display correctly.');
	    }
	  },

	  // Save calendars with error handling
	  async setSavedCalendars(savedCalendars) {
	    try {
	      await chrome.storage.sync.set({ savedCalendars });
	    } catch (error) {
	      console.error('Error saving calendars:', error);
	      let errorMessage = 'Error saving calendar. ';
	      
	      if (error.message && error.message.includes('QUOTA_BYTES_PER_ITEM quota exceeded')) {
	        errorMessage += 'Storage quota exceeded. Please remove some calendars before adding new ones.';
	      } else if (error.message && error.message.includes('MAX_WRITE_OPERATIONS_PER_MINUTE quota exceeded')) {
	        errorMessage += 'Too many operations. Please wait a moment before trying again.';
	      } else {
	        errorMessage += 'Please try again.';
	      }
	      
	      throw new Error(errorMessage);
	    }
	  },

	  // Remove a calendar by nickname
	  async removeCalendar(nickname) {
	    try {
	      const savedCalendars = await this.getSavedCalendars();
	      delete savedCalendars[nickname];
	      await this.setSavedCalendars(savedCalendars);
	    } catch (error) {
	      console.error('Error removing calendar:', error);
	      let errorMessage = 'Error removing calendar. ';
	      
	      if (error.message && error.message.includes('MAX_WRITE_OPERATIONS_PER_MINUTE quota exceeded')) {
	        errorMessage += 'Too many operations. Please wait a moment before trying again.';
	      } else {
	        errorMessage += 'Please try again.';
	      }
	      
	      throw new Error(errorMessage);
	    }
	  },

	  // Add or update a calendar
	  async saveCalendar(nickname, calendarId) {
	    try {
	      const savedCalendars = await this.getSavedCalendars();
	      
	      // Check for duplicate and get confirmation if needed
	      if (savedCalendars[nickname]) {
	        const confirmOverwrite = confirm(`The nickname "${nickname}" already exists with calendar ID:\n${savedCalendars[nickname]}\n\nDo you want to overwrite it with the new calendar ID:\n${calendarId}?`);
	        if (!confirmOverwrite) {
	          return false; // User cancelled
	        }
	      }
	      
	      savedCalendars[nickname] = calendarId;
	      await this.setSavedCalendars(savedCalendars);
	      return true; // Success
	    } catch (error) {
	      throw error; // Re-throw to be handled by caller
	    }
	  },

	  // Get Quick Add button visibility preference
	  async getQuickAddButtonVisible() {
	    try {
	      const storage = await chrome.storage.sync.get('quickAddButtonVisible');
	      // Default to false (hidden) as requested
	      return storage.quickAddButtonVisible ?? false;
	    } catch (error) {
	      console.error('Error loading Quick Add button preference:', error);
	      return false; // Default to hidden on error
	    }
	  },

	  // Set Quick Add button visibility preference
	  async setQuickAddButtonVisible(visible) {
	    try {
	      await chrome.storage.sync.set({ quickAddButtonVisible: visible });
	    } catch (error) {
	      console.error('Error saving Quick Add button preference:', error);
	      throw new Error('Error saving Quick Add button preference. Please try again.');
	    }
	  }
	};

	// UI Elements
	const input = document.getElementById('quick-event-input');
	const highlights = document.getElementById('quick-event-highlights');
	const preview = document.getElementById('quick-event-preview');
	const createBtn = document.getElementById('quick-event-create');
	const statusText = document.getElementById('quick-event-status');
	const helpBtn = document.getElementById('quick-event-help');
	const settingsBtn = document.getElementById('quick-event-settings');
	const loading = document.getElementById('loading');
	const errorMessage = document.getElementById('error-message');
	const shortcutLabel = document.getElementById('quick-event-shortcut');

	// ---------------------------------------------------------------------------
	// Embedded mode: inside Google Calendar this page runs in an iframe opened by
	// the content script's "Quick add" button. It talks to that page with
	// postMessage instead of closing a popup window.
	// ---------------------------------------------------------------------------

	const params = new URLSearchParams(location.search);
	const EMBEDDED = params.has('embed') && window.parent !== window;
	const HOST_ORIGIN = 'https://calendar.google.com';

	function setTheme(theme) {
	  if (theme === 'dark' || theme === 'light') document.documentElement.dataset.theme = theme;
	}

	function postToHost(type, extra = {}) {
	  if (EMBEDDED) window.parent.postMessage({ source: 'gcal-nl-panel', type, ...extra }, HOST_ORIGIN);
	}

	if (EMBEDDED) {
	  document.documentElement.classList.add('embedded');
	  setTheme(params.get('theme'));

	  // Let the host size the iframe to fit whatever view is showing.
	  new ResizeObserver(() => {
	    postToHost('resize', { height: document.body.getBoundingClientRect().height });
	  }).observe(document.body);

	  window.addEventListener('message', (event) => {
	    if (event.source !== window.parent || event.origin !== HOST_ORIGIN) return;
	    const msg = event.data;
	    if (!msg || msg.source !== 'gcal-nl-host') return;
	    if (msg.type === 'focus') {
	      hideHelp();
	      hideSettings();
	      input.focus();
	    }
	    if (msg.type === 'theme') setTheme(msg.theme);
	  });

	  document.addEventListener('keydown', (e) => {
	    if (e.key === 'Escape') {
	      e.preventDefault();
	      postToHost('close');
	    }
	  });
	}

	// ---------------------------------------------------------------------------
	// Keyboard shortcut. Chrome owns extension shortcuts: extensions can read
	// them but only the user can change them, at chrome://extensions/shortcuts.
	// ---------------------------------------------------------------------------

	async function getShortcut() {
	  try {
	    const commands = await chrome.commands.getAll();
	    const action = commands.find(c => c.name === '_execute_action');
	    return action?.shortcut || '';
	  } catch {
	    return '';
	  }
	}

	// "Alt+Shift+C" -> separate keys; Mac returns symbols like "⌘E" or "⇧⌘K".
	function shortcutKeys(shortcut) {
	  if (shortcut.includes('+')) return shortcut.split('+');
	  const keys = [];
	  for (const ch of shortcut) {
	    if ('⌘⌥⇧⌃'.includes(ch)) keys.push(ch);
	    else if (keys.length && !'⌘⌥⇧⌃'.includes(keys[keys.length - 1])) keys[keys.length - 1] += ch;
	    else keys.push(ch);
	  }
	  return keys;
	}

	function renderShortcut(el, shortcut) {
	  el.replaceChildren();
	  if (!shortcut) {
	    el.textContent = 'No shortcut set';
	    el.classList.add('shortcut-missing');
	    return;
	  }
	  el.classList.remove('shortcut-missing');
	  for (const key of shortcutKeys(shortcut)) {
	    const kbd = document.createElement('kbd');
	    kbd.textContent = key;
	    el.appendChild(kbd);
	  }
	}

	function openShortcutSettings() {
	  chrome.tabs.create({ url: 'chrome://extensions/shortcuts' });
	  if (!EMBEDDED) window.close();
	}

	async function loadShortcutLabel() {
	  const shortcut = await getShortcut();
	  shortcutLabel.replaceChildren();
	  if (shortcut) {
	    const keys = document.createElement('span');
	    keys.className = 'shortcut-keys';
	    renderShortcut(keys, shortcut);
	    shortcutLabel.append('Open anywhere with ', keys);
	  } else {
	    const link = document.createElement('button');
	    link.type = 'button';
	    link.className = 'link-btn';
	    link.textContent = 'Set a keyboard shortcut';
	    link.addEventListener('click', openShortcutSettings);
	    shortcutLabel.append(link);
	  }
	}

	const EXAMPLES = [
	  'Lunch with Sam Friday 1pm l(Cafe Rio)',
	  'Gym every Mon and Wed 7am',
	  "Mom's birthday Nov 5 every year"
	];

	// Saved @nicknames, loaded once and refreshed when settings change.
	let savedCalendars = {};
	let currentEntries = [];

	async function loadCalendarsForPreview() {
	  try {
	    savedCalendars = await ChromeStorage.getSavedCalendars();
	  } catch {
	    savedCalendars = {};
	  }
	  renderPreview();
	}

	chrome.storage.onChanged.addListener((changes, area) => {
	  if (area === 'sync' && changes.savedCalendars) {
	    savedCalendars = changes.savedCalendars.newValue || {};
	    renderPreview();
	  }
	});

	// Re-parse on every keystroke: parsing takes well under a millisecond.
	input.addEventListener('input', () => {
	  hideError();
	  autoGrow();
	  renderPreview();
	});

	input.addEventListener('scroll', () => {
	  highlights.scrollTop = input.scrollTop;
	});

	// Handle Enter key to create events
	input.addEventListener('keydown', async (e) => {
	  if (e.key === 'Enter' && !e.shiftKey) {
	    e.preventDefault();
	    if (!createBtn.disabled) {
	      await handleCreateEvents();
	    } else {
	      showFirstError();
	    }
	  }
	});

	// Handle create button click
	createBtn.addEventListener('click', async (e) => {
	  e.preventDefault();
	  if (!createBtn.disabled) {
	    await handleCreateEvents();
	  }
	});

	// Handle help button click
	helpBtn.addEventListener('click', (e) => {
	  e.preventDefault();
	  showHelp();
	});

	// Handle settings button click
	settingsBtn.addEventListener('click', (e) => {
	  e.preventDefault();
	  showSettings();
	});

	function autoGrow() {
	  input.style.height = 'auto';
	  input.style.height = Math.min(input.scrollHeight + 2, 160) + 'px';
	  highlights.style.height = input.style.height;
	}

	// ---------------------------------------------------------------------------
	// Live preview
	// ---------------------------------------------------------------------------

	const ICONS = {
	  when: '<path d="M12 2a10 10 0 1 0 0 20 10 10 0 0 0 0-20zm0 18a8 8 0 1 1 0-16 8 8 0 0 1 0 16zm.5-13H11v6l5.2 3.2.8-1.3-4.5-2.7V7z"/>',
	  recurrence: '<path d="M7 7h10v3l4-4-4-4v3H5v6h2V7zm10 10H7v-3l-4 4 4 4v-3h12v-6h-2v4z"/>',
	  location: '<path d="M12 2a7 7 0 0 0-7 7c0 5.3 7 13 7 13s7-7.7 7-13a7 7 0 0 0-7-7zm0 9.5a2.5 2.5 0 1 1 0-5 2.5 2.5 0 0 1 0 5z"/>',
	  details: '<path d="M4 6h16v2H4V6zm0 5h16v2H4v-2zm0 5h10v2H4v-2z"/>',
	  calendar: '<path d="M19 4h-1V2h-2v2H8V2H6v2H5a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6a2 2 0 0 0-2-2zm0 16H5V9h14v11z"/>',
	  warning: '<path d="M1 21h22L12 2 1 21zm12-3h-2v-2h2v2zm0-4h-2v-4h2v4z"/>',
	  error: '<path d="M12 2a10 10 0 1 0 0 20 10 10 0 0 0 0-20zm1 15h-2v-2h2v2zm0-4h-2V7h2v6z"/>'
	};

	function icon(name) {
	  return `<svg class="preview-icon" viewBox="0 0 24 24" aria-hidden="true">${ICONS[name]}</svg>`;
	}

	function escapeHTML(value) {
	  return String(value)
	    .replace(/&/g, '&amp;')
	    .replace(/</g, '&lt;')
	    .replace(/>/g, '&gt;')
	    .replace(/"/g, '&quot;')
	    .replace(/'/g, '&#x27;');
	}

	function row(kind, html) {
	  return `<div class="preview-row preview-row-${kind}">${icon(kind)}<span>${html}</span></div>`;
	}

	function renderPreview() {
	  const text = input.value;
	  const now = new Date();
	  currentEntries = text.trim() ? parseInput(text, { now, calendars: savedCalendars }) : [];

	  renderHighlights(text, currentEntries);

	  if (currentEntries.length === 0) {
	    preview.innerHTML = `
      <div class="preview-empty">
        <span class="preview-empty-label">Try</span>
        ${EXAMPLES.map(ex => `<button type="button" class="example-chip">${escapeHTML(ex)}</button>`).join('')}
      </div>`;
	    preview.querySelectorAll('.example-chip').forEach(chip => {
	      chip.addEventListener('click', () => {
	        input.value = chip.textContent;
	        input.focus();
	        input.setSelectionRange(input.value.length, input.value.length);
	        autoGrow();
	        renderPreview();
	      });
	    });
	  } else {
	    preview.innerHTML = currentEntries.map(entry => renderCard(entry, now)).join('');
	  }

	  const okCount = currentEntries.filter(entry => entry.ok).length;
	  const hasErrors = currentEntries.some(entry => !entry.ok);
	  const errorCount = currentEntries.length - okCount;
	  createBtn.disabled = okCount === 0 || hasErrors;
	  const total = currentEntries.length;
	  createBtn.textContent = total > 1 ? `Add ${total} events` : 'Add event';
	  if (hasErrors) {
	    statusText.textContent = errorCount === 1 ? '1 event needs fixing' : `${errorCount} events need fixing`;
	    statusText.hidden = false;
	  } else {
	    statusText.hidden = true;
	  }
	}

	function renderCard(entry, now) {
	  const event = entry.event;
	  if (!event) {
	    return `<div class="preview-card has-error">${row('error', escapeHTML(entry.error))}</div>`;
	  }

	  const title = event.title
	    ? `<div class="preview-title">${escapeHTML(event.title)}</div>`
	    : '<div class="preview-title preview-muted">(No title)</div>';

	  const rows = [row('when', escapeHTML(describeWhen(event, now)))];
	  if (event.recurrence) rows.push(row('recurrence', escapeHTML(describeRecurrence(event.recurrence))));
	  if (event.location) rows.push(row('location', escapeHTML(event.location)));
	  if (event.details) rows.push(row('details', `<span class="preview-clamp">${escapeHTML(event.details)}</span>`));
	  if (event.calendar) {
	    const label = entry.calendarId
	      ? `${escapeHTML(event.calendar)} <span class="preview-muted">${escapeHTML(entry.calendarId)}</span>`
	      : escapeHTML(event.calendar);
	    rows.push(row('calendar', label));
	  }
	  event.warnings
	    .filter(w => !(w.startsWith('No title') && event.title))
	    .forEach(w => rows.push(row('warning', escapeHTML(w))));
	  if (!entry.ok) rows.push(row('error', escapeHTML(entry.error)));

	  return `<div class="preview-card${entry.ok ? '' : ' has-error'}">${title}${rows.join('')}</div>`;
	}

	function showFirstError() {
	  preview.querySelector('.preview-card.has-error')?.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
	}

	statusText.addEventListener('click', showFirstError);

	// Mirror the textarea text behind it, wrapping recognised words in <mark>s.
	function renderHighlights(text, entries) {
	  const spans = [];
	  for (const entry of entries) {
	    if (!entry.event) continue;
	    for (const span of entry.event.spans) {
	      spans.push({ kind: span.kind, start: entry.offset + span.start, end: entry.offset + span.end });
	    }
	  }
	  spans.sort((a, b) => a.start - b.start);

	  let html = '';
	  let cursor = 0;
	  for (const span of spans) {
	    if (span.start < cursor) continue;
	    html += escapeHTML(text.slice(cursor, span.start));
	    html += `<mark class="hl-${span.kind}">${escapeHTML(text.slice(span.start, span.end))}</mark>`;
	    cursor = span.end;
	  }
	  html += escapeHTML(text.slice(cursor));
	  // A trailing newline needs a character after it to take up space.
	  highlights.innerHTML = html + '\u200b';
	  highlights.scrollTop = input.scrollTop;
	}

	// ---------------------------------------------------------------------------
	// Create
	// ---------------------------------------------------------------------------

	async function handleCreateEvents() {
	  const entries = parseInput(input.value, { now: new Date(), calendars: savedCalendars });
	  const failed = entries.filter(entry => !entry.ok);
	  if (entries.length === 0) return;
	  if (failed.length > 0) {
	    renderPreview();
	    return;
	  }

	  try {
	    showLoading();
	    hideError();

	    const urls = entries.map(entry => buildEventUrl(entry.event, { calendarId: entry.calendarId }));
	    urls.forEach(url => {
	      chrome.tabs.create({ url });
	    });

	    // Clear input and show success
	    input.value = '';
	    renderPreview();

	    if (EMBEDDED) {
	      // Inside Google Calendar: hand back to the page instead of closing.
	      postToHost('created');
	    } else {
	      // Close popup after short delay
	      setTimeout(() => {
	        window.close();
	      }, 500);
	    }
	  } catch (error) {
	    showError(`${error.message}. Please try a different format, like "Gym tomorrow 2pm"`);
	  } finally {
	    hideLoading();
	  }
	}

	// Show loading state
	function showLoading() {
	  loading.classList.add('show');
	  createBtn.disabled = true;
	  helpBtn.disabled = true;
	}

	// Hide loading state
	function hideLoading() {
	  loading.classList.remove('show');
	  helpBtn.disabled = false;
	  renderPreview();
	}

	// Show error message
	function showError(message) {
	  errorMessage.textContent = message;
	  errorMessage.classList.add('show');
	}

	// Hide error message
	function hideError() {
	  errorMessage.classList.remove('show');
	}

	// Show help information
	function showHelp() {
	  // Hide the main container and show help
	  const mainContainer = document.querySelector('.quick-event-popup-container');
	  let helpContainer = document.querySelector('.help-container');
	  
	  if (!helpContainer) {
	    helpContainer = createHelpContainer();
	    document.body.appendChild(helpContainer);
	  }
	  
	  mainContainer.style.display = 'none';
	  helpContainer.style.display = 'block';
	}

	// Create help container
	function createHelpContainer() {
	  const container = document.createElement('div');
	  container.className = 'help-container';
	  
	  container.innerHTML = `
    <div class="help-header">
      <h3 class="help-title">Natural Language Event Creation Help</h3>
      <button class="help-back-btn" id="help-back">← Back</button>
    </div>
    
    <div class="help-content">
      <div class="help-section">
        <h4>Basic Examples:</h4>
        <ul>
          <li>"Clean the house tomorrow 2pm"</li>
          <li>"Lunch Friday 1pm to 2pm"</li>
          <li>"Doctor appointment next Monday 10am"</li>
        </ul>
      </div>

      <div class="help-section">
        <h4>Advanced Features:</h4>
        <ul>
          <li><strong>Descriptions:</strong> "Meeting d(discuss project timeline)"</li>
          <li><strong>Locations:</strong> "Dinner l(Applebees)"</li>
          <li><strong>Recurring:</strong> "Team standup every Monday 9am"</li>
          <li><strong>Multiple events:</strong> "Jam session 1pm; Carlos Birthday 5pm every year"</li>
          <li><strong>Calendar targeting:</strong> "Meeting tomorrow 2pm @work"</li>
        </ul>
      </div>

      <div class="help-section">
        <h4>Time Formats:</h4>
        <ul>
          <li>"tomorrow", "next week", "Friday"</li>
          <li>"2pm", "19:40", "2:30pm"</li>
          <li>"10am to 5pm", "9am-10am", "for 90 min", "for 2 hours"</li>
          <li>No time = all-day event: "Offsite Jan 12", "Trip 9/1-9/10"</li>
        </ul>
      </div>

      <div class="help-section">
        <h4>Recurrence Patterns:</h4>
        <ul>
          <li>"every day", "every week", "every month"</li>
          <li>"every Monday", "every Mon and Wed", "every other Friday"</li>
          <li>"every weekday", "every 2 weeks", "every year", "... daily"</li>
        </ul>
      </div>

      <div class="help-section">
        <h4>Calendar Nicknames:</h4>
        <ul>
          <li>Set up calendar nicknames in Settings (⚙️ button)</li>
          <li>Use @nickname to target specific calendars</li>
          <li>Examples: @work, @personal, @gym</li>
          <li>Use Settings for my calendars > Integrate calendar > Calendar ID to get email address for calendar</li>
        </ul>
      </div>

      <div class="help-section">
        <h4>Tips:</h4>
        <ul>
          <li>To change the keyboard shortcut that opens this window, go to Settings (⚙️) → Keyboard shortcut.</li>
        </ul>
      </div>
    </div>
  `;
	  
	  // Add event listener for back button
	  const backBtn = container.querySelector('#help-back');
	  backBtn.addEventListener('click', () => {
	    hideHelp();
	  });
	  
	  return container;
	}

	// Hide help and show main container
	function hideHelp() {
	  const mainContainer = document.querySelector('.quick-event-popup-container');
	  const helpContainer = document.querySelector('.help-container');
	  
	  if (helpContainer) {
	    helpContainer.style.display = 'none';
	  }
	  mainContainer.style.display = 'flex';
	}

	// Show settings dialog
	async function showSettings() {
	  // Hide the main container and show settings
	  const mainContainer = document.querySelector('.quick-event-popup-container');
	  let settingsContainer = document.querySelector('.settings-container');
	  
	  if (!settingsContainer) {
	    settingsContainer = createSettingsContainer();
	    document.body.appendChild(settingsContainer);
	  }
	  
	  mainContainer.style.display = 'none';
	  settingsContainer.style.display = 'block';
	  
	  // Load and display saved calendars
	  await loadSavedCalendars();
	  
	  // Load and display Quick Add button preference
	  await loadQuickAddButtonPreference();

	  renderShortcut(document.querySelector('#shortcut-current'), await getShortcut());
	}

	// Create settings container
	function createSettingsContainer() {
	  const container = document.createElement('div');
	  container.className = 'settings-container';
	  
	  container.innerHTML = `
    <div class="settings-header">
      <h3 class="settings-title">Settings</h3>
      <button class="settings-back-btn" id="settings-back">← Back</button>
    </div>
    
    <div class="settings-section">
      <h4 class="settings-section-title">Keyboard shortcut</h4>
      <div class="shortcut-row">
        <span class="shortcut-keys" id="shortcut-current"></span>
        <button class="quick-event-btn quick-event-btn-secondary" id="shortcut-change">Change</button>
      </div>
      <p class="settings-description settings-description-flush">
        Opens this window from any tab. Chrome manages extension shortcuts, so
        <strong>Change</strong> opens Chrome's shortcuts page: find this extension
        and click the pencil next to "Activate the extension".
      </p>
    </div>

    <div class="settings-section">
      <h4 class="settings-section-title">Quick Add Button</h4>
      <div class="settings-option">
        <label class="toggle-container">
          <input type="checkbox" id="quick-add-toggle" class="toggle-input">
          <span class="toggle-label">Show Quick Add button on Google Calendar</span>
        </label>
        <p class="settings-description">
          Shows a "Quick add" button in the bottom-right corner of Google Calendar that opens this window.
        </p>
      </div>
    </div>
    
    <div class="settings-section">
      <h4 class="settings-section-title">Calendar Nicknames</h4>
      <div class="calendar-table-container">
      <table class="calendar-table">
        <thead>
          <tr>
            <th>Nickname</th>
            <th>Calendar ID</th>
            <th>Action</th>
          </tr>
        </thead>
        <tbody id="calendar-table-body">
          <tr class="add-row">
            <td>
              <input type="text" class="nickname-input" placeholder="@nickname" maxlength="50" id="new-nickname">
            </td>
            <td>
              <input type="text" class="calendar-id-input" placeholder="calendar@example.com" maxlength="180" id="new-calendar-id">
            </td>
            <td>
              <button class="save-btn" id="save-calendar">Save</button>
            </td>
          </tr>
        </tbody>
      </table>
    </div>
  `;
	  
	  // Add event listeners
	  setupSettingsListeners(container);
	  
	  return container;
	}

	// Setup settings event listeners
	function setupSettingsListeners(container) {
	  const backBtn = container.querySelector('#settings-back');
	  const saveBtn = container.querySelector('#save-calendar');
	  const nicknameInput = container.querySelector('#new-nickname');
	  const calendarIdInput = container.querySelector('#new-calendar-id');
	  const quickAddToggle = container.querySelector('#quick-add-toggle');

	  container.querySelector('#shortcut-change').addEventListener('click', openShortcutSettings);
	  
	  // Back button
	  backBtn.addEventListener('click', () => {
	    hideSettings();
	  });
	  
	  // Quick Add button toggle
	  quickAddToggle.addEventListener('change', async (e) => {
	    try {
	      // Open Google Calendar tabs pick this up through chrome.storage.onChanged.
	      await ChromeStorage.setQuickAddButtonVisible(e.target.checked);
	    } catch (error) {
	      console.error('Error saving Quick Add button preference:', error);
	      // Revert the toggle if save failed
	      e.target.checked = !e.target.checked;
	      alert('Error saving preference: ' + error.message);
	    }
	  });
	  
	  // Save button
	  saveBtn.addEventListener('click', async () => {
	    await saveNewCalendar();
	  });
	  
	  // Auto-format nickname with @ symbol and validate characters
	  nicknameInput.addEventListener('input', (e) => {
	    let value = e.target.value;
	    
	    // Ensure it starts with @
	    if (value && !value.startsWith('@')) {
	      value = '@' + value;
	    }
	    
	    // Remove invalid characters (keep only alphanumeric after @)
	    if (value.length > 1) {
	      const afterAt = value.substring(1);
	      const cleanAfterAt = afterAt.replace(/[^a-zA-Z0-9]/g, '');
	      value = '@' + cleanAfterAt;
	    }
	    
	    e.target.value = value;
	  });
	  
	  // Enter key to save
	  calendarIdInput.addEventListener('keydown', async (e) => {
	    if (e.key === 'Enter') {
	      e.preventDefault();
	      await saveNewCalendar();
	    }
	  });
	}

	// Load saved calendars from storage
	async function loadSavedCalendars() {
	  try {
	    const storage = await chrome.storage.sync.get('savedCalendars');
	    const savedCalendars = storage.savedCalendars || {};
	    
	    displayCalendars(savedCalendars);
	  } catch (error) {
	    console.error('Error loading saved calendars:', error);
	    // Show user-friendly error message
	    alert('Error loading saved calendars. The settings may not display correctly.');
	    // Still try to display empty calendars as fallback
	    displayCalendars({});
	  }
	}

	// Display calendars in the table
	function displayCalendars(calendars) {
	  const tbody = document.querySelector('#calendar-table-body');
	  const addRow = tbody.querySelector('.add-row');
	  
	  // Clear existing rows (except add row)
	  const existingRows = tbody.querySelectorAll('tr:not(.add-row)');
	  existingRows.forEach(row => row.remove());
	  
	  // Add calendar rows
	  Object.entries(calendars).forEach(([nickname, calendarId]) => {
	    const row = document.createElement('tr');
	    row.innerHTML = `
      <td class="nickname-cell">${sanitizeInputForHTML(nickname)}</td>
      <td class="calendar-id-cell" title="${sanitizeInputForHTML(calendarId)}">${truncateCalendarId(sanitizeInputForHTML(calendarId))}</td>
      <td>
        <button class="remove-btn" data-nickname="${sanitizeInputForHTML(nickname)}">Remove</button>
      </td>
    `;
	    
	    // Add remove functionality
	    const removeBtn = row.querySelector('.remove-btn');
	    removeBtn.addEventListener('click', async () => {
	      await removeCalendar(nickname);
	    });
	    
	    tbody.insertBefore(row, addRow);
	  });
	}

	// Truncate calendar ID for display
	function truncateCalendarId(calendarId) {
	  if (calendarId.length <= 30) {
	    return calendarId;
	  }
	  return calendarId.substring(0, 30) + '...';
	}

	// Sanitize user input to prevent XSS (for HTML display only)
	function sanitizeInputForHTML(input) {
	  if (typeof input !== 'string') return '';
	  
	  return input
	    .replace(/</g, '&lt;')
	    .replace(/>/g, '&gt;')
	    .replace(/"/g, '&quot;')
	    .replace(/'/g, '&#x27;')
	    .replace(/\//g, '&#x2F;')
	    .trim();
	}

	// Light sanitization for event text (preserves slashes for date parsing)
	function sanitizeInput(input) {
	  if (typeof input !== 'string') return '';
	  
	  return input
	    .replace(/</g, '&lt;')
	    .replace(/>/g, '&gt;')
	    .trim();
	}

	// Save new calendar
	async function saveNewCalendar() {
	  const nicknameInput = document.querySelector('#new-nickname');
	  const calendarIdInput = document.querySelector('#new-calendar-id');
	  
	  let nickname = sanitizeInput(nicknameInput.value);
	  const calendarId = sanitizeInput(calendarIdInput.value);
	  
	  if (!nickname || !calendarId) {
	    alert('Please enter both nickname and calendar ID');
	    return;
	  }
	  
	  // Ensure nickname starts with @
	  if (!nickname.startsWith('@')) {
	    nickname = '@' + nickname;
	  }
	  
	  // Validate nickname format (only alphanumeric characters after @)
	  const nicknamePattern = /^@[a-zA-Z0-9]+$/;
	  if (!nicknamePattern.test(nickname)) {
	    alert('Invalid nickname format. Nicknames must start with @ and contain only alphanumeric characters (letters and numbers). No spaces, hyphens, or special characters allowed.\n\nExample: @work, @personal, @gym123');
	    return;
	  }
	  
	  // Validate calendar ID format (comprehensive email validation)
	  const emailPattern = /^[a-zA-Z0-9.!#$%&'*+/=?^_`{|}~-]+@[a-zA-Z0-9](?:[a-zA-Z0-9-]{0,61}[a-zA-Z0-9])?(?:\.[a-zA-Z0-9](?:[a-zA-Z0-9-]{0,61}[a-zA-Z0-9])?)*$/;
	  if (!emailPattern.test(calendarId)) {
	    alert('Invalid calendar ID format. Calendar IDs must be valid email addresses.\n\nExamples:\n• your-calendar@gmail.com\n• calendar+work@example.com\n• calendar123@domain.co.uk\n• work.calendar@company.org');
	    return;
	  }
	  
	  // Additional validation for calendar ID length (Google Calendar limits)
	  if (calendarId.length > 254) {
	    alert('Calendar ID is too long. Please use a shorter email address (maximum 254 characters).');
	    return;
	  }
	  
	  try {
	    // Get existing calendars
	    const storage = await chrome.storage.sync.get('savedCalendars');
	    const savedCalendars = storage.savedCalendars || {};
	    
	    // Check for duplicate nickname and confirm overwrite
	    if (savedCalendars[nickname]) {
	      const confirmOverwrite = confirm(`The nickname "${nickname}" already exists with calendar ID:\n${savedCalendars[nickname]}\n\nDo you want to overwrite it with the new calendar ID:\n${calendarId}?`);
	      if (!confirmOverwrite) {
	        return;
	      }
	    }
	    
	    // Add new calendar
	    savedCalendars[nickname] = calendarId;
	    
	    // Save to storage
	    await chrome.storage.sync.set({ savedCalendars });
	    
	    // Clear inputs
	    nicknameInput.value = '';
	    calendarIdInput.value = '';
	    
	    // Reload display
	    await loadSavedCalendars();
	    
	  } catch (error) {
	    console.error('Error saving calendar:', error);
	    let errorMessage = 'Error saving calendar. ';
	    
	    if (error.message && error.message.includes('QUOTA_BYTES_PER_ITEM quota exceeded')) {
	      errorMessage += 'Storage quota exceeded. Please remove some calendars before adding new ones.';
	    } else if (error.message && error.message.includes('MAX_WRITE_OPERATIONS_PER_MINUTE quota exceeded')) {
	      errorMessage += 'Too many operations. Please wait a moment before trying again.';
	    } else {
	      errorMessage += 'Please try again.';
	    }
	    
	    alert(errorMessage);
	  }
	}

	// Remove calendar
	async function removeCalendar(nickname) {
	  try {
	    const storage = await chrome.storage.sync.get('savedCalendars');
	    const savedCalendars = storage.savedCalendars || {};
	    
	    delete savedCalendars[nickname];
	    
	    await chrome.storage.sync.set({ savedCalendars });
	    
	    // Reload display
	    await loadSavedCalendars();
	    
	  } catch (error) {
	    console.error('Error removing calendar:', error);
	    let errorMessage = 'Error removing calendar. ';
	    
	    if (error.message && error.message.includes('MAX_WRITE_OPERATIONS_PER_MINUTE quota exceeded')) {
	      errorMessage += 'Too many operations. Please wait a moment before trying again.';
	    } else {
	      errorMessage += 'Please try again.';
	    }
	    
	    alert(errorMessage);
	  }
	}

	// Load Quick Add button preference and update toggle
	async function loadQuickAddButtonPreference() {
	  try {
	    const isVisible = await ChromeStorage.getQuickAddButtonVisible();
	    const toggle = document.querySelector('#quick-add-toggle');
	    if (toggle) {
	      toggle.checked = isVisible;
	    }
	  } catch (error) {
	    console.error('Error loading Quick Add button preference:', error);
	    // Default to false (unchecked) if loading fails
	    const toggle = document.querySelector('#quick-add-toggle');
	    if (toggle) {
	      toggle.checked = false;
	    }
	  }
	}

	// Hide settings and show main container
	function hideSettings() {
	  const mainContainer = document.querySelector('.quick-event-popup-container');
	  const settingsContainer = document.querySelector('.settings-container');
	  
	  if (settingsContainer) {
	    settingsContainer.style.display = 'none';
	  }
	  mainContainer.style.display = 'flex';
	}

	// Auto-focus input when popup opens
	document.addEventListener('DOMContentLoaded', () => {
	  input.focus();
	});

	renderPreview();
	loadCalendarsForPreview();
	loadShortcutLabel();

})();
