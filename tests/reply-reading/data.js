// Frozen 23 Dec 2026, 11:30 PM IST, before any label or AI answer existed.
const KINDS=[
["promise","Promise to pay","Gives a day to pay"],
["time","Wants time","Will pay or can't pay, with no clear day"],
["paid","Says it's paid","Claims the money is already given"],
["complaint","Complaint","Problem with goods, rate or bill"],
["order","About goods","Wants or asks about goods"],
["other","Unclear or other","Can't tell, or something else"]];
const R=["Bhai Friday ko pakka bhej dunga","Pehle wo toote hue biscuit ka hisaab karo","Haan haan ho jayega","2 bori cheeni aur 1 tin refined bhej dena","Maine to Monday ko hi GPay kar diya tha, check karo","Abhi dukaan mandi chal rahi hai, thoda time do","kal shaam tak 5000 daal deta hu","Friday ko mat aana, shaadi mein hu","Itna bill kaise? Pichli baar 8,000 bola tha","salary aate hi de dunga","15 ko pension aayegi tab de dungi","Dekhte hain bhai","cash de diya tha aapke ladke ko Saturday ko","Kal tak bhej dena 5 carton Parle","Thoda tight hai is mahine","oil ka tin leak tha, uska paisa kaato pehle","parso subah aa jao, cash ready rahega","Kaun bol raha hai?","Detergent 3 peti aur bhej do, hisaab baad mein","7 tareekh tak aadha, baaki month end","ho gaya bhai, screenshot bhejta hu","agle hafte dekhta hu","rate zyada lagaya hai aapne is baar","Link nahi khul raha, dusra bhejo","Budhwar ko 7,000 bhej dunga, pakka","beta bimar hai, paise hospital mein lag gaye","5 bori chawal Sankranti se pehle chahiye","theek hai","wo bill to papa ne clear kar diya na?","kal kal karte ho, itni jaldi kya hai","aaj raat 10 baje tak pura transfer","maal expiry date wala bheja tha, wapas lo","abhi baahar hu, aake baat karta hu","Sankranti ke baad clear kar dunga, 16 tareekh pakka","Refined ka kya rate chal raha hai aaj?","paisa aane do customer se, fir karta hu","Itwar ko dukaan pe aao, hisaab kar lenge","Is baar nahi ho payega bhai","bhai order cancel kar do, maal nahi chahiye","mera hisaab clear hai, dubara dekho"];
// The fixed rule: keyword lists, checked in this order.
function rule(t){t=t.toLowerCase();
const day=/\b(aaj|kal|parso|monday|tuesday|wednesday|thursday|friday|saturday|sunday|somwar|mangal|budhwar|guruwar|shukrawar|shaniwar|itwar|month end|\d{1,2} (ko|tareekh))\b/,
pay=/\b(bhej dunga|de dunga|de dungi|kar dunga|dunga|daal deta|transfer|cash|pay)\b/,
paid=/\b(kar diya|de diya|bhej diya|paid|ho gaya)\b/,
bad=/\b(kharab|toot\w*|leak|expir\w*|galat|wapas|damage|zyada|kaise)\b/,
goods=/\b(bori|peti|carton|tin|order|chahiye|maal|rate|bhej do|bhej dena)\b/,
time=/\b(tight|time|baad|mandi|ruko|nahi ho|hafte)\b/;
if(paid.test(t))return"paid";if(bad.test(t))return"complaint";if(day.test(t)&&pay.test(t))return"promise";if(goods.test(t))return"order";if(time.test(t))return"time";return"other"}
