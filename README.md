# 家齊校園：躲避教官

在 3D 校園裡避開巡邏的教官，收集三個發光物品，再回到校門。教官穿綠色 Polo 衫和牛仔褲；被發現後會追趕，利用建築遮擋視線有機會甩掉他。被抓到後可以重新挑戰。

- 電腦：WASD 或方向鍵移動，拖曳畫面環顧，Shift 快走。
- 手機：使用畫面方向鍵移動，拖曳畫面環顧，按住「快跑」可加速。
- 小地圖會標示物品與教官；收集完成後也會標示校門。
- 在教官附近快跑會引起注意，他會前往聲音出現的位置查看；失去目標後會搜索周邊、停下環顧，再恢復巡邏。每局的巡邏方向會隨機決定。
- 建築會擋住教官視線，但可以從廣場矮花台與座椅上方看到玩家；這些物件仍會阻擋行走。

## 雙人連線

遊戲支援兩人合作：建立房間後分享五碼房碼，隊友加入後由房主開始。玩家位置、共用道具、教官與勝負狀態會透過 Vercel API 和 Neon PostgreSQL 同步；被抓的玩家停止移動，隊友仍可繼續。房主離線逾 30 秒時，另一位在線玩家會接手。同步目前以約 0.65 秒輪詢進行，樓層欄位先固定在可玩的地面層；新增可走樓層後再接入實際樓層高度。

要啟用多人，將倉庫匯入 Vercel（`vercel.json` 會設定建置和 `dist/` 輸出），為專案設定 `DATABASE_URL` 為 Neon PostgreSQL 連線字串，再部署。第一次呼叫房間 API 時會建立房間與玩家資料表。GitHub Pages 是靜態網站，無法執行此 API；在 Pages 上仍可玩單人。未設定 Neon/Vercel 時也保留單人遊戲。

## 開啟與開發

使用 Chrome 開啟 `index.html` 即可遊玩。需要修改程式時，安裝 Node.js 24 和 Chrome，然後執行：

```sh
npm ci
npm run build:pages
npm test
```

`npm run build` 會更新供直接開啟的 `campus.js`；`npm run build:pages` 另外產生發布用的 `dist/`。推送至有權限的 GitHub 倉庫後，在 Settings → Pages 將來源設為 GitHub Actions；工作流程會建置、測試並部署 `main`。開發進度與待辦見 [knowledge/plan.md](knowledge/plan.md)。

本遊戲以 [CCSH_model](https://github.com/timcsy/CCSH_model) 的非官方校園估模為基礎。以下保留原模型紀錄；其中原專案的線上連結是校園漫遊，並非本遊戲的發布網址。

---

# 家齊高中校園漫遊 v0.20（原模型紀錄）

[開啟線上校園](https://timcsy.github.io/CCSH_model/)　·　[部署紀錄](https://github.com/timcsy/CCSH_model/actions/workflows/pages.yml)

## 建模工作區

[建模進度](docs/建模進度.md) · [待拍攝清單](docs/待拍攝清單.md) · [建築尺寸紀錄](docs/建築尺寸紀錄.md) · [素材分析紀錄](docs/素材分析紀錄.md)

新照片放入 `references/inbox/`。整理後依用途分到 maps（地圖）、gate（校門）、buildings（建築）、roads（道路）、vegetation（植栽）、textures（材質）。Git 只追蹤這七個資料夾的佔位檔。

## 專案結構

| 路徑 | 用途 |
| --- | --- |
| `index.html` | 離線與線上共用的入口 |
| `data/campus.json` | 衛星底圖尺寸、比例與原點 |
| `data/buildings/roofs.json` | 十組建築名稱、屋頂邊界與樓層 |
| `src/main.js` | 校園場景、建築、操場與漫遊控制 |
| `src/finishes.js` | 材質與日照 |
| `scripts/` | Pages 打包、截圖、鳥瞰與衛星比對工具 |
| `tests/` | 漫遊碰撞、廣場階梯及跑道測試 |
| `references/` | 本機參考資料和預覽圖，不納入 Git |
| `campus.js` | 由 npm run build 產生，保留在 Git 供離線開啟 |
| `dist/` | GitHub Pages 發布內容，由 npm run build:pages 重建 |
| `.github/workflows/pages.yml` | 自動測試與部署 |

請從專案根目錄執行下列指令。修改原始碼後，請一併提交重新建置的 `campus.js`。

## 建置與發布
使用 Node.js 24 和 Chrome。首次執行 npm ci，再執行 npm run build:pages 及 npm test。推送至 main 後，GitHub Actions 通過測試才會部署 dist 到 Pages。也可在 Actions 選擇 Deploy campus to GitHub Pages，從 main 手動執行。

儲存庫與網站均為公開。dist 只包含 index.html、campus.js 和 Three.js 授權文字。references 內的照片、地圖、預覽與比較頁是本機工作資料，未上傳到 GitHub。以下歷史紀錄中的本機連結僅在原始工作區可用。
用 Chrome 開啟 index.html，離線可用。WASD 移動，拖曳轉頭，Shift 快走，M 切換鳥瞰。編輯 src/main.js 後執行 npm run build。原始照片放 references/inbox，不會自動上傳。

## 依據與限制
- [校方 115 學年度公告](https://www.ccsh.tn.edu.tw/01_news_view.aspx?news=20260722113525248&page=6) 的配置圖已存為 references/maps/map.pdf。用於樓名、樓層和相對方位。樓層並排示意，不按圖直接量距。
- [Esri World Imagery 參考範圍](https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/export?bbox=13380524,2629657,13380864,2629937&bboxSR=3857&imageSR=3857&size=850,700&format=jpg&f=image) 北向上，以 850 × 700 畫面手動讀取屋頂邊界，當地地面每像素約 0.368 公尺。影像日期未知，屋頂偏移、陰影及遮蔽會影響估算。健康路以南完全排除。模型未嵌入底圖。
- 目前僅室外和穿堂。層高暫設 3.7 公尺，外牆、招牌、入口形式、樹木、球場線、屋頂板件和穿堂淨寬均待核對。東側附屬設施與連廊未完成。小地圖為示意。

## 補拍順序（全數待拍）
見 references/maps/補拍位置.svg，箭頭代表拍攝方向。手機橫向 1×，保留原檔，避開人臉與車牌，僅在可進入處拍攝。
1. 健康路校門前安全人行道，朝校內，含兩側邊界和屋頂。校正校名、門柱與前棟比例。
2. 面向校門向左移約 8 步，斜向右拍入口到前棟，確認退縮與雨遮。
3. 穿堂入口向操場，地板和天花板同時入鏡，確認通道寬高與柱列。
4. 操場靠校門側回拍整個前棟，確認背面、樓層與通道位置。
5. 操場中間面向信義樓，含左右轉角，確認窗格與植栽。
6. 同地向右拍仁愛樓，含地面、屋頂和兩端，確認東側立面及連接方式。

可選量一對柱子中心距作比例基準。每次更新保留原照片編號、確認項目與仍待核對項目。

## v0.2 健康路正面
參考 [Google 街景 2025 年 1 月](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=22.98137,120.20085&heading=0&pitch=12&fov=100)。①已有正面參考，優先補③穿堂和②側面。校名、水平遮陽、東翼直柵與門扇依外觀估模。鐵門保留開口供通行。穿堂柱列、各層退縮及尺寸仍待核對。街景未嵌入。

## v0.3 沿街視角
左上選單可到六個觀察點。街道寬度與校牆為漫遊示意。Google 街景均顯示 2025 年 1 月，僅參照外觀，未嵌入影像。依既有配置圖推定樓名。
- [永福路](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=22.98196,120.20006&heading=90&pitch=17) 西側合併量體，淺拱、直向遮陽、冷氣。兩樓分界待確認。
- [五妃街西段](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=22.98264,120.20038&heading=170&pitch=17) 四維樓挑廊、深色欄杆及上層窗帶。
- [五妃街中段](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=22.98262,120.20096&heading=180&pitch=17) 信義樓後棟（暫稱）灰色窗框、藍紫直柵、簡化校徽。
- [忠義路北段](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=22.98219,120.20169&heading=288&pitch=17) 淺色瓷磚、圓形開口。暫將圓孔配置在教育資料館側，與印染樓分界需補拍。
- [忠義路南段](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=22.98173,120.20172&heading=276&pitch=17) 深灰直柱與格窗暫配在科學實驗大樓。仁愛樓僅套用鄰近窗型。
- 南側沿用 v0.2。優先補拍⑥和⑤，再從東側校內斜拍圓孔與旁棟交界，最後由操場向西拍和平樓及雁翔樓。

## v0.4 操場與校內立面
左上「校內與沿街視角」前四項為北、西、東、南。執行 node scripts/courts.cjs 可重新產生四張模型預覽。
- [校方操場照片](https://www.ccsh.tn.edu.tw/upload/英文封面.jpg) 可見綠地、藍色球架、紅跑道、樹列、淺色腰牆和連續窗。依五層樓及樹列推定為西、北側。西側透空磚、北側走廊按照片特徵近似。
- [校方儀隊照](https://www.ccsh.tn.edu.tw/upload/ccsh儀隊-20260305095547.jpg) 可見灰階梯、方柱、透空牆。依影像暫畫四道跑道。
- [102 週年園遊會預定圖](https://www.ccsh.tn.edu.tw/newsupload/114學年度_102週年校慶園遊會攤位配置圖.pdf) 存於 references/maps/fair.pdf。依圖配置兩全場、東側兩半場與南側司令臺。為保留通行，臺階位置略偏東。線位與尺寸未實測。
- 東側仁愛樓、南側連廊、角落各棟仍借用相鄰窗型推估，未確認精確跨數、連廊樓層與欄杆。請優先補⑥仁愛樓、④前棟含司令臺，再補西北角交界。校內活動照片未作貼圖。

## v0.5 驗證與 v0.6 校慶影像修正
v0.5 已重新建置並檢視操場四向畫面，修正北側圓孔牆及柱列碰撞。node tests/verify.cjs 斷言校門直走能穿過穿堂、在北牆及圓孔牆前停下，並測試鳥瞰往返。node scripts/courts.cjs 產生四向與四個新視角。左上選單末端可切換司令臺、穿堂、仁愛樓與高處俯看，高處視角移動即回到地面。

校方《家齊世紀 齊綻風華》以播放器分段檢視，未使用影片貼圖。
- [00:09](https://www.youtube.com/watch?v=pVvVft25980&t=9s) 以東側半場、跑道彎道與前棟判斷方位。校內看向南側時，透空磚塔在右、網格連廊在左。修正 v0.4 偏東的臺階，改成正對穿堂的低臺與灰階。東側局部有白色橫百葉。司令臺精確邊界、後側通道高差及穿堂內部樑柱仍為估值。
- [00:12](https://www.youtube.com/watch?v=pVvVft25980&t=12s) 和長版 01:44 為相近畫面。圓孔牆及樓梯段為外觀，沒有開放上樓。
- [00:16](https://www.youtube.com/watch?v=pVvVft25980&t=16s) 與 [00:19](https://www.youtube.com/watch?v=pVvVft25980&t=19s) 樹列、階梯、花臺、轉角教室。東側百葉覆蓋範圍、北側圓孔牆的確切跨距待核對。
- [03:50](https://www.youtube.com/watch?v=pVvVft25980&t=230s) 西側中央與兩端直窗。
最需要的補照為穿堂中間朝操場（含地板、天花及臺階）、司令臺側面連同塔樓、仁愛樓正面含兩端。

## v0.7 圖書館頻道其他影片
左上視角選單末四項可從校門內看穿堂、從跑道側看司令臺、從操場看仁愛樓正面、從穿堂回望校門。對照模型預覽 references/court14.jpg 至 court17.jpg。

- [Be the Change! 00:06](https://www.youtube.com/watch?v=ftZUOVvKLbo&t=6s) 及 [01:21](https://www.youtube.com/watch?v=ftZUOVvKLbo&t=81s) 有入口斜角、門口幾何鋪面、樑柱與右側通道。內側柱距、樑深、地坪分格及紅色箱體的數量按透視估算。
- [擁抱夢想～齊綻光芒 00:37](https://www.youtube.com/watch?v=xt8PjnHrFxE&t=37s) 正面可見左上螢幕、青綠門、透空磚與網格連廊。畫面沒有交代穿堂全深。
- 抽查[另一剪輯](https://www.youtube.com/watch?v=3VCAOqiUMiU)、[志工訪談](https://www.youtube.com/watch?v=cqrMXxfWg5Y)、[訪校演講](https://www.youtube.com/watch?v=5hzw3memVjQ) 的片段未取得清楚的司令臺側面及仁愛樓正面。維持 v0.6 推估尺寸，僅細化階緣、平臺接縫、門窗、欄杆和百葉支架。
- 補拍優先順序：沿南側跑道拍完整臺階側面，操場中線朝東拍仁愛樓全寬，穿堂中間往操場拍地坪高差。可用上述視角比對。

## v0.8 運動會照片對照
查閱[官網活動花絮](https://www.ccsh.tn.edu.tw/album_list.aspx)、[百年校慶專區](https://padlet.com/library494/padlet-8miu2qiddueiltz8)和[家齊高中點點滴滴 2.0 相片](https://www.facebook.com/profile.php?id=61550693413573&sk=photos)。公開相片格中跑者經過透空磚塔的兩張縮圖可見灰階與紅褐色矮牆，依塔樓位置推定為司令臺旁。登入提示限制後續檢視，未確認牆體長度、高度、用途與分格。未複製照片作貼圖。
修正臺面與前後階梯重疊，補上側牆碰撞。選單新增跑道斜角、穿堂中央及仁愛樓全景（court18–20）。後兩處沿用原估模，仍待完整實景。

## v0.9 仁愛樓操場面
[Google 地圖使用者相片，2023 年 5 月](https://www.google.com/maps/@22.981624,120.200817,3a,75y,90t/data=!3m8!1e2!3m6!1sCIHM0ogKEICAgICxh9O8iwE!2e10!3e12!6shttps:%2F%2Flh3.googleusercontent.com%2Fgrass-cs%2FAL4_8Wj4wWJ_BsDEDPRWZV4pu5DzQzQpqVVaz1SveIMCnt0KC9sD1gc2uGEGlT0lYCcY8ITeK_YwfN_Diow9M08IQIzNY9nUUu3MZpOBQxZMa4p-_5eJmwK11OpnQ9usIkCZmw_eLwbQ%3Dw114-h86-k-no!7i4000!8i3000?hl=zh-TW&entry=ttu&g_ep=EgoyMDI2MTIxMy4wIKXMDSoASAFQAw%3D%3D)。依左方信義樓圓孔牆及球場方位，判斷右側為仁愛樓。參照三、四樓淺色橫百葉、二樓開放走廊、屋頂女兒牆及高樹冠調整。樹位、格數、高度沿用比例推估，未重建活動帳篷。照片為斜角，一樓受遮擋。地圖只顯示部分內容，未取得穿堂朝操場或司令臺側面新照。選單末項與 references/court21.jpg 為近似取景。未嵌入原照。

## v0.11 鳥瞰
M 開啟北朝上的正交俯視，右上切換斜視，M 返回原位。對照 Esri 屋頂重新分組深色板件，東南側限於既有屋頂。板件性質及跨距為估計。node scripts/bird.cjs 產生桌面與手機預覽。

## v0.11 屋頂與東南角
依前述 Esri 影像的板件群、色差與校方樓層圖調整屋面。對照[校慶影片約 00:09](https://www.youtube.com/watch?v=pVvVft25980&t=9s)前棟架高板件與塔樓、[00:12](https://www.youtube.com/watch?v=pVvVft25980&t=12s)信義樓屋突及女兒牆。東南角沿忠義路的轉折暫併入科學實驗大樓，屋突用途、東側分棟、板架與牆高均為估算。node scripts/roofs.cjs 更新選單末三個屋頂視角，node scripts/bird.cjs 更新俯視與斜視。

## v0.12 校舍名稱核對
依[114 親職手冊第 136 頁](https://www.ccsh.tn.edu.tw/newsupload/114%E8%A6%AA%E8%81%B7%E6%89%8B%E5%86%8A%28%E5%85%A8%29.pdf#page=136)及 references/maps/map.pdf，將前棟標為忠孝樓西棟、東棟。115 圖西側合標和平樓－雁翔樓，尚未確定分棟界線。四維樓二樓禮堂不另算一棟。東側立體車棚依 114 手冊三層用途與 115 圖兩段位置示意，形式、樓高及尺寸待照片確認。鳥瞰可開關樓名，視角選單末項可查看車棚。標籤數量不代表校方正式建物總數。

## v0.13 信義樓北側
依使用者指出的後棟和 Esri 北側長屋面補建五妃街沿街建築，將原歸入信義樓的沿街校徽與直柵移至後棟。四層為暫估，棟距、連接方式未實測。[校方全校平面分佈圖](https://www.ccsh.tn.edu.tw/upload/校園平面圖.pdf)列有教學資源中心，未確認與這排屋頂一一對應，故「信義樓後棟」僅為位置說明。選單末項可由五妃街上空比對。

## v0.14 九區疊合
[互動核對頁](references/audit/index.html) 可選 v0.13 和 v0.14，滑桿控制模型透明度，點格放大。北朝上，Esri 原始 850×700 像素影像裁切左上 (205,52)，右下 (655,382)。每一影像像素對應約 0.368 公尺，九區面積相同。模型相機固定在 (X(430),160,Z(217))，正交幅寬 165.6 公尺，輸出 1350×990。兩版使用相同變換，不對個別建築拉伸配準。以肉眼核對屋頂、球場色塊與道路，並非實測或獨立測量。原圖可能有投影差與時差，窄屋面先以棚頂和連接構件表現，不據此推斷新樓名。九區明細在核對頁下方。
node scripts/audit.cjs 由 src/main.js 重新產生修正後俯視，node scripts/compare.cjs before after 重製疊合圖。before.png 為修改前保留的俯視基準。

## v0.15 樓層與連廊核對
交叉參照 [Google 校園衛星圖](https://www.google.com/maps/@22.98200,120.20086,20z/data=!3m1!1e3?hl=zh-TW)、[北側衛星圖](https://www.google.com/maps/@22.98226,120.20060,20z/data=!3m1!1e3?hl=zh-TW)、[校方配置圖](references/maps/map.pdf)、[114 親職手冊第 136 頁](https://www.ccsh.tn.edu.tw/newsupload/114%E8%A6%AA%E8%81%B7%E6%89%8B%E5%86%8A%28%E5%85%A8%29.pdf#page=136)及校慶影片。Google 圖僅目視核對，未嵌入。影像標示的版權年份不代表拍攝日。

|區位|地上層數採用值|根據與限制|
|---|---|---|
|忠孝樓東西棟|5|[00:09](https://www.youtube.com/watch?v=pVvVft25980&t=9s)可見網格連接，按手冊和樓板高度調整二至五樓通橋。|
|信義樓|4|[00:12](https://www.youtube.com/watch?v=pVvVft25980&t=12s)、[00:16](https://www.youtube.com/watch?v=pVvVft25980&t=16s)與 2023 操場照、衛星圖核對兩處圓孔牆和西段斜廊。斜度估計。|
|仁愛樓、教育資料館|各 4|校方圖與[00:19](https://www.youtube.com/watch?v=pVvVft25980&t=19s)支持轉角有走廊，層層連通情況未知。|
|印染實驗大樓、科學實驗大樓|各 4|平面圖標至 4 樓，印染樓 1 樓用途及仁愛樓南端相接樓層待查。|
|和平樓－雁翔樓|5|依 115 圖地上樓層標記，未拆分樓名界線。|
|四維樓、信義樓後棟|3、4，均暫估|禮堂挑高、後棟真實高度及與信義樓的兩處短接仍需照片。|
|東側立體車棚|3|沿用手冊分層。東南街角另補低棚，屋頂下方用途未確認。|

一般樓層按 3.7 公尺建模，模型樓板標高不等於實測高度。上層走廊與斜廊僅外觀。Google 圖不足以確認另有獨立教學樓。03:50、01:44 播放器取樣未可靠定位，未用來推斷新樓高。
執行 node scripts/audit.cjs src/main.js v15 與 node scripts/compare.cjs v15 產生新版九區圖。選單最後三項為西段斜廊、東北轉角、東南棚頂。

## v0.16 官網外觀校正
- [東南角官網照](https://www.ccsh.tn.edu.tw/upload/baner1.jpg) 可辨識暖色校名牆、直排金字、灰色直柱和欄杆。按健康路南側設置，校徽採簡化三角輪廓，字距、板寬與窗格尺寸未實測。
- [忠孝樓官網照](https://www.ccsh.tn.edu.tw/upload/banner01.jpg) 對照紫色格柵、橫遮陽、入口題字與伸出小樑。沒有套用網站歡迎字樣。
- [Snake & Ladder](https://www.youtube.com/watch?v=GUwziowKXD8) 抽查約 00:01、00:40、01:27、02:20、02:51。[舞蹈演出](https://www.youtube.com/watch?v=O9SyUcFp-sg) 抽查約 00:01、00:51、01:49、02:55、03:31。兩片標題標示 4K，播放器實際影像寬 854 像素。取樣以舞臺布幕為主，未據此修建永久設施。
- 執行 node scripts/facade.cjs 重新輸出 court30、court31 兩張模型預覽。node scripts/audit.cjs src/main.js v16 和 node scripts/compare.cjs v16 更新核對頁。

## v0.17 材質與光影
[六個視角比較頁](references/materials.html)保留 v0.16 與本次同視角的差異。src/finishes.js 產生外牆磁磚、地坪、枝葉遮罩及天空。外牆分格約 20 × 10 公分，地磚約 40 × 40 公分，皆為視覺估計。樹形、雲層、日照及色彩為示意。
載入時擷取一次操場中央六面環境，所有窗共用，依觀察方向變化，非逐窗鏡射。場景保持靜止時重用畫面。更動建築或日照後需重新載入。執行 npm run build、node tests/verify.cjs 和 node scripts/refresh.cjs 可打包、檢查行走及重製全部預覽。

## v0.18 圖書館廣場與操場
選單前五項為黃色入口、階梯廣場、花架下、圖書館回望操場及跑道與球場。選「圖書館 · 黃色入口」後按 W 可沿中央扶手之間走上平臺。入口為外觀，圖書館內部及二樓以上未開放。

- 依[正面照片](references/buildings/event3-1.jpg)、[廣場側面](references/buildings/event3-2.jpg)與[踏階照片](references/buildings/event3-3.jpg)製作斜切立面、YOUR LIBRARY 字樣、轉角走廊、階梯、欄杆、花架與樹穴。教資館、信義樓和仁愛樓交界的位置以校方圖和操場視角推定。斜切角度、九階踏步、高差約 1.13 公尺、門寬、木構件及座椅均為估計，未作無障礙路線認證。
- [校方無障礙地圖](references/maps/access-map.pdf)用於核對樓名及相對位置。教資中心在信義樓北方，中央短接取代先前假設的兩端通橋。東北角教資館、東側印染大樓與仁愛樓、東南角科實樓、南側忠孝樓東西棟、西側雁翔樓和西北四維樓均依圖標名。西側在 115 圖另有和平樓合標，這版依無障礙圖顯示雁翔樓，不推定兩者分界。保留與衛星影像吻合的主要建築輪廓，調整機踏車停車棚位置，連接樓層和棚體分段仍為推估。
- 操場仍以原有衛星座標和[校慶配置圖](references/maps/fair.pdf)兩座全場、兩座半場為依據。跑道外框估約 91 × 42.6 公尺，四道，非實測。修改地表色差、球場交界、跑道線、小地圖與東北角廣場銜接。健康路以南不納入。
- npm run build 後執行 node tests/plaza-test.cjs、node tests/verify.cjs、node scripts/refresh.cjs、node scripts/audit.cjs src/main.js v18、node scripts/compare.cjs v18。互動核對頁保留 v0.13 至 v0.18。

## v0.19 跑道彎道校正
[跑道正投影](references/track-plan.png)與[衛星比對頁](references/audit/index.html)。依[校方園遊會配置圖](references/maps/fair.pdf)、Google 地圖衛星影像及[校慶影片 00:09](https://www.youtube.com/watch?v=pVvVft25980&t=9s)採兩段平行直道加兩端圓弧近似。南面遮擋，外框 91 × 42.6 公尺及四道均沿用估計。舊版 2048 × 1024 的貼圖被非等比拉伸，彎道半軸為 22.75 和 21.3 公尺。現用公尺繪製，外緣半徑 21.3 公尺、單側直線 48.4 公尺，道線間隔約 1.08 公尺。小地圖共用相同路徑。node tests/track-test.cjs 檢查模型弧線取樣並輸出正投影，非實地測量。

## v0.20 六道與南側延伸直道
取代 v0.19 的四道假設。[百年校慶儀隊照](https://www.ccsh.tn.edu.tw/upload/ccsh儀隊-20260305095547.jpg)、[校慶空拍約 00:10](https://www.youtube.com/watch?v=pVvVft25980&t=9s)可辨認東彎的分道線，最內側灰色排水蓋另計。校方[115 年運動會抽籤結果](https://www.ccsh.tn.edu.tw/01_news_view.aspx?news=20261102122035786)女子 400 公尺有一組實排六道。校方[操場照片](https://www.ccsh.tn.edu.tw/upload/英文封面.jpg)及[03:48–03:49](https://www.youtube.com/watch?v=pVvVft25980&t=228s)可見西彎和忠孝樓前延伸鋪面。兩側都保留連續彎道，直道白線沿南側越過切點，北側沒有足夠證據增設。未據此認定直道賽程或起終點。
以 91 × 42.6 公尺外框估算，暫設外緣半徑 21.3 公尺、分道間距 1.03 公尺，南側鋪面從模型 x=-46 到 x=41，並非實測。保留兩全場及兩半場，微調東側半場位置避免壓線。node tests/track-test.cjs 檢查 2 × 181 × 7 個弧線位置及直道三個橫切面，node scripts/track-views.cjs 輸出操場及新增三視角。九區疊合頁可切換 v0.19、v0.20。
