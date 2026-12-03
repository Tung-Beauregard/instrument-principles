# 離子阱質譜原理(拆開探索):維護說明

## 2026-10-13:併入「離子阱質譜」,改名「拆開探索」

- 這一頁原名「LCQ 離子之旅」,入口有自己的卡片。2026-10-13 起和 `../lcq/` 合併成同一份教材「離子阱質譜」的兩個畫面:`lcq/` 是「動畫講解」,本頁是「拆開探索」。網址 `lcq-3d/` 不變。
- 入口:`content/instruments.json` 與入口靜態備援拿掉了這一張卡片,`assets/lcq-3d.svg` 一併刪除。本頁不在清單裡,`scripts/check-site.mjs` 用 `extraPages` 照樣檢查它的連結、返回入口連結與控制字元,並確認至少有一份教材連到它。
- 分頁列:`lcq/` 與本頁把「離子阱質譜」做成一組(`<span class="sn-lesson" role="group">`,樣式 `.sn-lesson`、`.sn-name`),裡面是「動畫講解」與「拆開探索」兩個連結,目前的畫面反白;其他教材的分頁列拿掉「離子之旅」,只連到 `../lcq/`。
- 本頁改了的文字:`<title>`、meta description、畫布的 `aria-label`、標題 `<h1>`(「離子阱質譜」「拆開探索」)、介紹最後一句「範例儀器是 LCQ Deca XP」、影片左上角的字卡 `drawBug()`(兩行都改用 `FONT.zh`)、導覽頭尾兩段字幕的章節名(`'LCQ DECA XP'` 改成 `'離子阱質譜'`)、原理視窗第一段、影片檔名 `VIDEO_NAME`(`離子阱質譜_拆開探索.mp4`),以及 `loadFonts()` 預載的字。機身上的「LCQ DECA」銘牌是模型的一部分,沒有改。
- 本頁的模型、模擬、導覽時間軸與資訊框都沒有改。

## 2026-10-05:即時繪圖效能

- 共用 `../assets/render-quality.js` 加入自動/流暢/完整畫質；`fitToWindow()` 同步後製與解析度，`frame()` 上限 60 FPS 並略過背景分頁。`tick()` 的科學計算、固定子步、粒子數與導覽時間軸不改。
- `drawStab()` 把固定穩定區、格線與座標快取到 `stabBackground`，只在畫布尺寸或字型就緒時重畫。離子點、MS/MS 活化標記仍畫在即時圖層，不快取動態資料。
- `updatePanels()` 的圖表與對應 3D 螢幕貼圖最高每秒更新 30 次；模式變更、時間重設與匯出不受此限制。
- `exportVideo()` 明確啟用完整後製，維持原匯出尺寸、fps 與固定時間步；完成或失敗後由 `onResize()` 恢復畫質。浮動資訊框和錄影流程保留。
- 排錯可加 `?perf=1`，顯示實際繪圖裝置、FPS 與繪圖比例；無遙測上傳。不要把軟體繪圖環境的數字視為一般 GPU 的效能。

`lcq-3d/index.html` 是單一 HTML 檔,用 three.js 0.183.2(jsDelivr ES module,經 importmap 載入)繪圖,不需要建置。檔案由作者電腦上的原始碼片段串接而成,串接時保留了分區標記,在檔案裡搜尋 `// ==== ` 就能跳到各區。

**正本:** 儲存庫裡的 `lcq-3d/index.html` 是正本,其他電腦或 AI 直接修改這個檔即可。作者電腦上的原始碼片段專案不在儲存庫中;作者若改用原始碼重新產生,必須先把儲存庫裡的修改併回原始碼,避免覆蓋別人的變更。

## 分區與主要名稱

| 分區 | 內容 | 常改的地方 |
|---|---|---|
| `00_core.js` | 共用工具、可重現亂數 `RNG`、示範樣品 `SPECIES`、`PRODUCT`、離子阱參數 `TRAP`、軸線高度 `AX`、`mzColor()` | 離子阱數值、示範樣品與峰高 |
| `10_scene.js` | 算圖器、相機、`OrbitControls`、bloom 後製、燈光、房間與實驗桌、`consoleScreen()`、直式螢幕的 `fitFov()` | 燈光亮度、bloom 門檻、預設鏡頭 |
| `20_materials.js` | 材質 `MAT`、剖面用的 `CUTMAT`(黃銅色切面)、玻璃 `glassMaterial()`、旋轉體剖面 `solidOfRevolution()`、`ringSolid()`、`postTo()` | 金屬顏色、剖面樣式 |
| `30_instrument.js` | 零件登記 `comp(id, xA, xE)`(組裝與展開的 x 位置)、組裝位置 `LAY`、離子源、毛細管、管透鏡、截取錐、`multipole()`、`plateLens()`、離子阱雙曲面電極 `TRAPPARTS`、偵測器 `DET` | 零件尺寸、位置、展開距離 |
| `32_facility.js` | 三個真空區的玻璃 `MANI`、幫浦群組 `PUMPS`、注射幫浦與 PEEK 管 `updatePeek()`、機殼 `CAB` 與 `setCabinetOpen()` | 壓力分區、機殼外觀 |
| `40_particles.js` | 點粒子(`PN` 覆蓋混合給離子、`PA` 相加混合給電子與氣體)、液滴、`SIM` 狀態、`stepSpray()`、`stepTransit()`(`SEG_SPEED` 各段速度)、`stepTrap()`(長期振盪、氦氣冷卻、射出、CID)、`stepFly()`(打拿極與電子雪崩)、`drawParticles()` | 粒子數量、速度、亮度 |
| `50_cycle.js` | 掃描循環 `CY`、各階段 `SEQ`(Full MS 與 MS/MS)、`M` = 位於射出點的 m/z(與 RF 振幅成正比)、質譜峰 `SPEC`、滑桿手動掃描 `manualStep()` | 各階段時間、MS/MS 前驅與碎片 |
| `60_panels.js` | Mathieu 穩定圖 `STAB`(數值積分網格與 β 表)、`drawStab()`、`drawSpec()`、主控台調諧參數 `TUNE_ROWS` | 圖表樣式、調諧參數示例值 |
| `70_overlay.js` | 零件標籤 `addLabel()`、`drawLabels()`;錄影用的字幕 `drawCaption()`、示波窗 `drawScopes()`、標題 `drawBug()` 與註記 `drawNote()`(網頁上播放導覽時,字幕與示波窗改由 `91_float.js` 的 DOM 資訊框顯示) | 標籤文字與位置、影片版面 |
| `80_tour.js` | 鏡頭關鍵格 `SHOTS`([時間, 相機位置, 看向哪裡, 視角, 是否停住])、分段字幕 `SCENES`、各段幫浦與玻璃濃淡 `SCENE_FX`、儀器指令 `TOUR_ACTIONS`、總長 `TOUR_DUR`、`resetForTour()` | 字幕、運鏡、導覽長度 |
| `85_help.js` | 「原理」視窗內容 `HELP_HTML` | 原理說明與數值表 |
| `90_main.js` | 視圖狀態 `VS`、`applyLayout()`、左側說明文字 `PHASE_WHY` 與 `COMP_WHY`、介面綁定 `bindUI()`、點零件飛鏡頭 `focusOn()`、主迴圈 `tick()`、`renderScene()`、`frame()`、導覽中的畫面疊加 `drawUIOverlay()`、預跑 `prewarm()`、`boot()` | 說明卡文字、互動行為 |
| `91_float.js` | 可拖動、可縮放的資訊框:`makeFloating()`、`initFloating()`、`pinFloat()`、`clampFloat()`、`resetAllFloats()`;導覽字幕與示波窗的 DOM 更新 `updateTourDom()`、`clearTourDom()` | 資訊框預設位置、縮放範圍 |
| `95_export.js`、`96_recui.js` | 錄影 `exportVideo()` 與錄影視窗 | 錄影解析度、位元率 |

網站版專用的分頁列樣式在 `<style>` 最後一段,`#sitenav` 開頭;「離子阱質譜」一組的 `.sn-lesson`、`.sn-name` 也在那裡,420 px 以下另有縮小字級的規則。

## 座標、尺度與模型階層

- 場景單位約為 1 cm。x 軸是離子行進方向(離子源在 −x,偵測器在 +x),y 軸朝上,離子軸線在 `y = AX = 5`,z 軸朝向預設相機。
- 每個零件是 `comp(id, xA, xE)` 建立的 `THREE.Group`,原點在導軌中心線上;組裝時 x = `xA`(取自 `LAY`),展開時移到 `xE`。`applyLayout()` 依 `VS.explode` 在兩者之間內插,離子阱的端蓋與間隔環另外向兩側分開 1.0 與 0.5。
- 粒子路徑由 `updateKeys()` 每格從零件目前位置算出(`K.nodes`),所以展開時離子仍沿著零件走。
- 離子阱電極用實際尺寸(r₀ = 0.707、z₀ = 0.785)。毛細管長度、多極柱與偵測器的尺寸是示意;液滴大小、離子點大小、阱內振盪振幅與頻率都經過放大,時間也放慢(自動循環中 m/z 150 至 2000 的掃描約 6.5 秒,實機約 0.34 秒)。
- 剖面零件用 `solidOfRevolution()` 建立,切口固定朝向相機上方(`CUT_CENTER`),切面一律用黃銅色材質 `MAT.steelCut`。

## 資訊框:拖動與縮放

- 五個資訊框:標題與說明(`.side`)、控制面板(`.ctl`)、穩定圖(`#pStab`)、質譜(`#pSpec`)、導覽字幕(`#pCap`),由 `initFloating()` 註冊。
- 預設位置完全由 CSS 決定。使用者第一次拖動或縮放時,`pinFloat()` 把目前畫面上的位置寫成左上角座標 `{x, y, s, w}`,之後用行內樣式定位;縮放用 CSS 變數 `--fs`(0.5 至 2.2),原點用 `--to`,字幕置中用 `--tx`。
- 狀態存在這台瀏覽器的 `localStorage`(鍵名 `lcq3d-panels-v1`);無法使用儲存空間時只在這次瀏覽有效。工具列的「重設版面」(`#layoutBtn`)呼叫 `resetAllFloats()` 全部還原;雙擊某個資訊框上緣的把手只還原那一個。
- 拖動:框面或上緣把手(`.fp-grip`);按鈕、滑桿與輸入框不會觸發拖動。縮放:右下角(`.fp-size`)。鍵盤:把手獲得焦點時用方向鍵移動(Shift 一次 40 px),縮放鈕用 + 和 − 鍵。
- 視窗大小改變時,`clampFloat()` 把資訊框拉回畫面內,至少保留一角與上緣把手。

## 視角操作(2026-10-07)

- 共用的 `../assets/camera-nav.js`:`bindUI()` 建立 `nav`,`frame()` 在 `!TOUR.on && !FLY.on` 時先 `nav?.step(dt)` 再 `controls.update()`。
- 滑鼠滾輪縮放,觸控板雙指平移、捏合縮放,方向鍵或 WASD 移動、+/− 縮放,R 回到開頁時的視角。E 已經是組裝與展開的切換,所以不開 Q/E 轉向。
- 導覽、錄影或說明視窗開著時不作用;一操作就停掉點零件時的鏡頭飛行(`FLY.on = false`)。資訊框把手與縮放鈕取得焦點時,方向鍵與 +/− 照原本移動或縮放資訊框(事件已被處理,視角操作略過)。
- 觀察點限制在預設觀察點半徑 60 的球內。

## 導覽流程

- 「播放導覽」或按 C:`startTour()` 先呼叫 `resetForTour()`(亂數種子 20261001,預跑 9 秒讓離子流穩定),之後每格 `tourStep()` 依時間執行 `TOUR_ACTIONS` 的儀器指令、依 `SHOTS` 內插相機(三次 Hermite,第 5 欄為 1 的關鍵格速度歸零)、依 `SCENES` 切換標籤、機身狀態與示波窗。
- 導覽時 `#app` 加上 `cine`:標題與說明隱藏,控制面板只留一列按鈕,穩定圖與質譜預設排在右側、字幕在下方中央;這些都還能拖動與縮放。窄螢幕(860 px 以下)示波窗預設縮成 0.62 倍,矮視窗(760 px 以下)縮成 0.8 倍。
- 網頁上的字幕與示波窗由 `updateTourDom()` 更新;錄影時不用 DOM,改由 `exportVideo()` 以固定版面把 `drawCaption()`、`drawScopes()` 畫進每一格,所以使用者調整的資訊框位置不影響影片。
- 再按一次、按 Esc 或播完:`stopTour()` 還原原本的掃描模式與機身狀態,`clearTourDom()` 收起字幕。

## 網址參數

- `?view=ext`、`?view=asm`、`?view=exp`:開啟時的機身狀態(外觀、組裝、展開)。
- `?tour`:開啟後直接播放導覽。
- 作者本機版另有自動錄影上傳參數,網站版不含。

分享預覽(2026-10-20):`<head>` 的 meta description 之後有 Open Graph 標籤,`og:title`、`og:description` 照抄本頁的 `<title>` 與 meta description,圖是 `../assets/og/lcq-3d.jpg`,由 `scripts/make-og-images.mjs` 開 `?view=asm` 等 12 秒後截下組裝視圖。改了標題、說明或開啟時的畫面,要一起改標籤或重產圖(見 README「分享預覽圖」)。

## 連動關係

- 每格 `tick()` 依序更新導覽或視圖狀態、`applyLayout()` 移動零件、`cycleStep()` 決定閘門與 RF、`simStep()` 推進粒子,接著 `renderScene()` 畫出粒子與兩張示波圖。
- 離子的 q 值由 `qOf(mz) = TRAP.qEject × CY.M / mz` 算出;`CY.M` 一變,穩定圖上的點、阱內振盪頻率與射出時機一起變。
- 偵測器收到離子時呼叫 `SIM.detectHook()`,在質譜上閃一下;峰高本身來自 `SPEC` 的理想值,不是粒子計數。
- 導覽開始時 `resetForTour()` 固定亂數種子並預跑 9 秒,所以每次導覽與錄影的畫面都相同。

## 錄影

「錄成影片」逐格算圖,用 WebCodecs 的 H.264 編碼,再用 jsDelivr 上的 mp4-muxer 5.2.2 封裝成 MP4。只有支援 `VideoEncoder` 的瀏覽器會顯示這個按鈕(Chrome、Edge;Firefox 也支援)。`pickConfig()` 依序試 Baseline 5.1、4.2、4.0(`avc1.42E033`、`avc1.42E02A`、`avc1.42E028`),都不支援才試 High 與 Main。Baseline 排在前面是因為 Firefox 的 High profile 編碼器會產生 B 畫格、畫格不照順序送出,mp4-muxer 會丟掉亂序的畫格,影片缺格(2026-10-22 用 Firefox 157 實測,改了之後 2 秒 60 格完整)。1080p、30 fps 全長 141 秒,一般筆電約 2 到 5 分鐘算完,檔案約 110 MB。錄好的影片不要提交進網站。

## 手機:轉向提示與橫拿時的控制面板(2026-10-22)

- 直拿的觸控手機開頁後提示一次「建議轉成橫式觀看」(共用的 `../assets/mobile-panels.js` 的 `createRotateHint()`,位置在 `.stats` 下方;導覽與錄影時不出現)。直拿的版面照原本的排法。
- 高度 500 px 以下的橫向畫面(`createMobilePanels` 的 `query`):控制面板 `.ctl` 搬進右上角的停靠區,收成「調整 · 掃描模式、機身、交流電壓、自動循環、導覽、錄影、原理、重設版面、畫質」細條,往下展開;標題排成一行、說明文字(`.brand p`、`.why`)省掉,分頁列讓出右上角。`frame()` 在 `renderScene()` 之前呼叫 `mp.applyView(camera)`,3D 移到標題與停靠區之外的空地。
- 2026-10-24 起「調整」細條改成畫面右緣、垂直置中的「‹」把手(`mobile-panels.js` 的 `rail`),下面是全螢幕鈕(瀏覽器支援時);點了控制面板從右上往下展開,排在把手左邊(停靠區右緣讓出 `--mp-rail-w`)。導覽與錄影時把手藏起來,停靠區回到右緣 12 px,示波窗的位置照下一條。
- 停靠區裡的控制面板不能拖動或縮放(`makeFloating()` 的 `startDrag` 看到 `.mp-dock` 就不動作,把手藏起來),手指在上面可以捲動停靠區。控制面板搬出 `#app` 之後,原本的 `#app.cine .ctl .row:not(.tools)` 對不到,所以另寫 `html.mp:has(#app.cine) .mp-dock .ctl .row:not(.tools)`:導覽與錄影時只留工具列。
- 橫拿導覽中的排法(2026-10-24 補,實機 742×298 與模擬的 823×320、844×390 原本都會重疊):停靠區只留「停止導覽、錄成影片、原理」一列(`#layoutBtn` 與畫質選單在導覽結束後還在),高約 48 px;兩個示波窗縮成 `--sfs`(0.62,高度 290 px 以下 0.55)倍,靠右疊在停靠區正下方(`top` 用 `mobile-panels.js` 在停靠區一變大小就更新的 `--mp-dock-h`);字幕 `#pCap` 貼底(原本窄螢幕為了讓出底部的控制面板把它抬高 114 px,手機橫拿時會壓在畫面正中間),在示波窗左邊的空間置中(`--scol` 是示波窗那一欄的寬度)。742×298 時停靠區 8–56、示波窗 64–170 與 178–284、字幕 198–290 px,互不重疊。600×280 這種更小的畫面,停靠區的三顆鈕排成兩列,第二個示波窗會超出底部一點。
- `mp` 在 `boot()` 之前建立,第一格的 `frame()` 就會用到;`scripts/check-mobile-panels.mjs` 檢查這些接線。

## 畫面大小:大螢幕放大與取景(2026-11-06)

- 使用者要求 1024×768、1080P、2K、4K 都看得清楚主體,做法見 README「畫面大小」。這一頁載入 `../assets/ui-scale.css`;CSS 最後一行把 `#sitenav`、`.side`、`.ctl`、兩個示波窗 `.scope`、字幕 `.cap`、`.hint`、`.modal`、`.recbox`、`.toast` 套上 `zoom: var(--ui,1)`。畫布上的零件標籤:`drawLabels()` 的尺寸參數從 `dpr` 改成 `dpr * uiScale()`;導覽左上角的標題(`drawBug`)上限從 1.3 改成 `max(1.3, uiScale())`。
- 浮動資訊框:`floatState` 的 `x`、`y` 照舊是螢幕像素(相對 `#app`),`applyFloat()` 寫進 `left`、`top` 時除以 `currentCSSZoom`;`w` 是放大前的寬度,`pinFloat()` 量寬度時除以 `--fs` 與 `currentCSSZoom`。存過的位置換了畫面大小照樣可用(`clampFloat()` 會拉回畫面內)。2026-11-06 實測:3840×2160 拖曳控制面板 (-600, +400) px,面板剛好移動 (-600, +400)。
- 取景:`frame()` 在 `mp.applyView(camera)` 沒有接手時呼叫 `fv.apply(camera)`(`../assets/free-view.js`,`fv` 在 `boot()` 前一行建立),把投影中心移到 `#sitenav`、`.side`、`.ctl`、`#pStab`、`#pSpec` 之間最大的空地,空地小時稍微拉遠(`camera.zoom` 最小 0.72),資訊框拖動後跟著重量。這一頁 1080P 時左上的說明也會擋到左端的噴霧室,所以寬度 761 px 以上一律作用(`query: '(min-width: 761px)'`,其他頁只在小螢幕);手機直拿照原本的排法,導覽與錄影(`TOUR.on`、`EXPORT.active`)不作用。
- 主樣式表的 vw、vh 除以 `var(--ui,1)`(手機的 `html.mp` 規則除外);3D 的解析度見 `render-quality.js`。
- 分頁列與控制面板:分頁列伸到右上控制面板底下時,控制面板改從分頁列下面開始(`top: 62px`,手機版與導覽時照原本)。2026-11-19 起分頁列只列質譜區,中文到 620 px,在 961 到 1039 px 寬時套用;英文見下一節(分頁列或控制面板變寬時要重量)。1101 到 1365 px 寬時左下的操作提示 `.hint` 的寬度只到穩定圖的左邊(`max-width: calc(50% - 389px)`,352 px 是 `.hud` 的 `--scope-w`,提示不在 `.hud` 裡面讀不到),不然會伸進穩定圖底下。這兩條是 2026-11-09 加的,以前中文在 1024×768 這類寬度分頁列一直壓著控制面板的「掃描」「機身」,1152×864 時「點零件看說明」壓在穩定圖的刻度上。改分頁列、控制面板或示波窗的大小時,在 961 到 1366 px 之間的幾種寬度中英各看一次。
- 資訊卡縮小(2026-12-02,使用者要求桌機上的面積約剩原本的 1/3,倍數見 `../assets/ui-scale.css`:`--ui-info` 是 `--ui` 的 0.58 倍、但不小於 0.8 倍,手機與錄影時等於 `--ui`):控制卡 `.ctl` 與兩個示波窗 `.scope` 照 `--ui-info`,左上資訊框 `.side` 照 `--ui`、裡面的讀值 `.stats` 與說明 `.why` 再乘 `--ui-info-rel`;3D 標籤畫在畫布上,`drawLabels` 的倍數改用 `infoScale()`(錄影時的 `drawLabels(og, …)` 另外算,不變)。這一頁直拿的手機沒有 `html.mp`,所以桌機才有的說明寬度(`min(330px, 100%)`)與小字(讀值名稱、說明小標、控制卡組名改成 11.5 px)寫在 `@media (min-width:761px) and (min-height:501px)` 裡(和 `mobile-panels.js` 的 MOBILE_QUERY 相反),`ui-scale.css` 也依畫面大小讓手機不縮。控制卡移到分頁列下面的 top 62 px、左下提示讓開穩定圖的 357 px 都用 `--ui-info-rel` 換算;資訊框的拖曳與縮放用 `cssZoom()`。

## 英文版(2026-11-06)

- 英文和中文寫在一起(做法見 `docs/I18N.md`):HTML 用 `data-en` 或 `lang="zh-Hant"` / `lang="en"` 兩份;程式用 `zhEn()`,包括 `addLabel()` 的名稱與讀值、`PHASE_NAME`、`PHASE_WHY`、`COMP_WHY`、`HELP_HTML`(第二個參數是整份英文)、導覽字幕 `SCENES`、`panelBg()` 的標題、`drawBug()`、`drawNote()`、錄影訊息、資訊框把手的提示與 `VIDEO_NAME`。讀值與控制面板的小標中文是「中文 + 英文大寫標籤」(例如「掃描 SCAN」),英文只留一個標籤。
- 導覽字幕不放慢,每一句英文(main 加 sub)不超過時間窗秒數 × 17 個字母,所以比中文精簡;116.5 秒(MS/MS 隔離)只有 3 秒,英文把 sub 併進 main、sub 留空。改中文字幕或時間時,英文照時間窗一起改。
- 只在英文作用的寫法:`wrapText()` 以單字斷行(錄影的字幕);`drawLabels()` 的說明字(例如 open、4 rods)用 `FONT.zh` 量寬度與畫,數值照用等寬字;CSS 在 961 到 1139 px 寬時把控制面板放到分頁列下面(`top: 62px`,導覽時照原本),因為英文的分頁列到 677 px、控制面板也比較寬,會蓋住控制面板的第一列(中文只到 1039 px,見上一節)。
- 英文的介紹寫成六行(和中文一樣),零件說明卡也控制在左側面板下緣約 520 px 以內;再長的話,1920×1080 會蓋住噴針旁的標籤,1366×768 會碰到穩定圖。

## 修改後的檢查

- 手機:390×844、360×680 直拿出現一次轉向提示、版面不變;742×298(實機橫拿)、780×300、844×390 橫拿時控制面板是右上角的「調整」細條,展開後 3D 移到左邊,導覽時只留一列工具,示波窗在它下面、字幕貼底,三者不重疊;詳見 [docs/VALIDATION.md](../docs/VALIDATION.md) 的「手機版面板收合」。
- 在網站根目錄執行 `node scripts/check-site.mjs`。
- 用 HTTP 預覽打開 `lcq-3d/`,確認畫面有動、console 沒有錯誤、分頁列能回到入口與其他教材,並在 390px、768px 與桌面寬度各看一次。
- 改了導覽時,按「播放導覽」從頭看到尾,確認字幕與鏡頭對得上。
- 改了資訊框時,在一般模式與導覽中各拖動、縮放一次,按「重設版面」確認回到預設位置;導覽中控制面板、示波窗與字幕不應重疊。
- 詳細步驟與預期結果見 [docs/VALIDATION.md](../docs/VALIDATION.md)。

## 設計取捨(可確認的部分)

- 離子用「覆蓋」混合而不是相加混合,避免上百顆離子疊在阱中心變成一團白光。
- bloom 門檻設在 1.45,金屬反光不會發光,只有離子、電子與指示燈會。
- 錄影逐格固定步長計算,電腦慢也不會掉格;導覽與錄影共用 `resetForTour()`,畫面可重現。
- 離子源畫成正交噴灑,依據是 LCQ Deca XP Plus 規格表;原始 Deca XP 與 XP MAX 的噴灑角度不同,未區分機型(見 INSTRUMENTS.md)。
