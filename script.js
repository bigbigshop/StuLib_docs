// StuLib 1.0.0 Docs — Theme, Navigation, Search, Copy Buttons, Bilingual Quiz

(function initStuLibDocs() {
    const isEn = document.documentElement.getAttribute('data-lang') === 'en';

    // --- Theme (default crisp light; respects saved choice) ---
    const themeBtn = document.getElementById('theme-toggle');
    function applyTheme(dark) {
        document.documentElement.classList.toggle('dark', dark);
        if (themeBtn) {
            themeBtn.innerHTML = dark ? '<i class="fas fa-sun"></i>' : '<i class="fas fa-moon"></i>';
            themeBtn.title = dark
                ? (isEn ? 'Switch to light mode' : '切換淺色模式')
                : (isEn ? 'Switch to dark mode' : '切換深色模式');
        }
        localStorage.setItem('stulib-theme', dark ? 'dark' : 'light');
    }
    const savedTheme = localStorage.getItem('stulib-theme');
    applyTheme(savedTheme === 'dark');
    if (themeBtn) {
        themeBtn.addEventListener('click', () => {
            applyTheme(!document.documentElement.classList.contains('dark'));
        });
    }

    // --- Preserve #hash when switching language ---
    document.querySelectorAll('.lang-switch a').forEach((a) => {
        a.addEventListener('click', (e) => {
            if (a.classList.contains('active')) { e.preventDefault(); return; }
            const hash = window.location.hash || '';
            if (hash) {
                e.preventDefault();
                window.location.href = a.getAttribute('href') + hash;
            }
        });
    });

    // --- Mobile sidebar drawer ---
    const menuBtn = document.getElementById('menu-btn');
    const sidebar = document.getElementById('sidebar');
    const backdrop = document.getElementById('sidebar-backdrop');
    function closeDrawer() {
        if (sidebar) sidebar.classList.remove('open');
        if (backdrop) backdrop.classList.remove('show');
    }
    if (menuBtn && sidebar) {
        menuBtn.addEventListener('click', () => {
            const open = sidebar.classList.toggle('open');
            if (backdrop) backdrop.classList.toggle('show', open);
        });
    }
    if (backdrop) backdrop.addEventListener('click', closeDrawer);
    document.querySelectorAll('.sidebar .nav-link').forEach((l) => {
        l.addEventListener('click', closeDrawer);
    });

    // --- Sidebar instant filter ---
    const filterInput = document.getElementById('sidebar-filter');
    if (filterInput) {
        const links = [...document.querySelectorAll('.sidebar .nav-link')];
        filterInput.addEventListener('input', () => {
            const q = filterInput.value.trim().toLowerCase();
            links.forEach((l) => {
                const match = !q || l.textContent.toLowerCase().includes(q) || (l.getAttribute('href') || '').toLowerCase().includes(q);
                l.classList.toggle('hidden-by-filter', !match);
            });
        });
    }

    // --- Scroll spy & back-to-top ---
    const backTop = document.getElementById('back-top');
    const anchors = [...document.querySelectorAll('h2[id], h3[id], section[id]')];
    const hashLinks = [...document.querySelectorAll('.sidebar .nav-link[href^="#"]')];

    function onScroll() {
        const y = window.scrollY;
        if (backTop) backTop.classList.toggle('show', y > 360);
        let current = '';
        for (const el of anchors) {
            if (el.getBoundingClientRect().top <= 120) current = el.id;
        }
        if (current) {
            hashLinks.forEach((l) => {
                l.classList.toggle('active', l.getAttribute('href') === '#' + current);
            });
        }
    }
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();
    if (backTop) {
        backTop.addEventListener('click', () => window.scrollTo({ top: 0, behavior: 'smooth' }));
    }

    // --- Copy code buttons ---
    document.querySelectorAll('.code-card').forEach((card) => {
        const head = card.querySelector('.code-card-head');
        const pre = card.querySelector('pre');
        if (!head || !pre || head.querySelector('.copy-btn')) return;
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'copy-btn';
        btn.textContent = isEn ? 'Copy' : '複製';
        btn.addEventListener('click', async () => {
            const text = pre.innerText;
            try {
                await navigator.clipboard.writeText(text);
                btn.classList.add('copied');
                btn.textContent = isEn ? 'Copied ✓' : '已複製 ✓';
                setTimeout(() => {
                    btn.classList.remove('copied');
                    btn.textContent = isEn ? 'Copy' : '複製';
                }, 1600);
            } catch (_) {
                btn.textContent = isEn ? 'Select to copy' : '請手動複製';
            }
        });
        head.appendChild(btn);
    });

    // --- StuLib 1.0.0 Bilingual Judge Interview Quiz ---
    const stage = document.getElementById('quiz-stage');
    const progLabel = document.getElementById('quiz-progress-label');
    const progFill = document.getElementById('quiz-progress-fill');
    if (!stage || !progLabel || !progFill) return;

    const bankZhEasy = [
        { q: 'StuLib 嘅全名係咩？', choices: ['Student Centred Library', 'Static Tuning Library', 'Single Thread Utility Lib', 'Standard Tracking Lib'], answer: 0, explain: 'StuLib = Student Centred Library，由舊版 EzLib 演進而來。' },
        { q: 'stuPID.drive() 嘅第一個參數單位係？', choices: ['馬達度數', '英吋 (inches)', '厘米', '毫秒'], answer: 1, explain: 'stuPID.drive 用英吋，可用手掣 menu 1 嘅 D: 量度。' },
        { q: 'stuPID.turn() 嘅角度係？', choices: ['相對而家轉幾多度', '絕對航向（0° 朝 +Y，順時針為正）', '弧度', '馬達轉數'], answer: 1, explain: 'StuLib 沿用 LemLib 絕對航向（度）。' },
        { q: 'StuLib 1.0.0 標頭檔放喺邊個資料夾？', choices: ['include/ezlib/', 'include/stulib/', 'include/pros/stulib/', 'src/customs/'], answer: 1, explain: '全部標頭已搬去 include/stulib/（例如 stulib/stu_compat.hpp）。' },
        { q: '開機初始化流程嘅正確順序？', choices: ['stu_init::begin → calibrate → PID/Lift → finish', '先 finish 再 calibrate', '只叫 chassis.calibrate', '放喺 opcontrol'], answer: 0, explain: 'initialize() 用 stu_init::begin → auton_select::init → stu_init::calibrate → PID/Lift → stu_init::finish。' },
        { q: 'StuLib 1.0.0 嘅 PID 架構係點？', choices: ['moveToPose 同 stuPID 共用一套 PID', '分拆 PID：LemLib 用 ControllerSettings，stuPID 用 set_*_constants', '只用 LemLib 唔用 stuPID', '所有動作冇 PID'], answer: 1, explain: '兩套 PID 獨立，短距精準同長距曲線唔再互相拖累。' },
        { q: 'stuPID.drive(24, 1500, {100}) 第二個參數 1500 係咩？', choices: ['最高速度', '逾時 timeout（毫秒）', 'kP', 'early_exit'], answer: 1, explain: '順序固定為 (目標, timeout, params, async)，第二個數係 timeout。' },
        { q: 'PID 調校嘅正確次序係？', choices: ['head → drive → turn', 'turn → drive → head', 'drive → head → turn', '同時一次改晒'], answer: 1, explain: '先調穩 turn，再調 drive，最後先調直行鎖向 head。' },
        { q: '調校 stuPID 時，SD 卡寫去邊個 CSV 檔？', choices: ['/usd/ezpid_tune.csv', '/usd/stupid_tune.csv', '/usd/pid.txt', '/usd/auton.csv'], answer: 1, explain: 'StuLib 1.0.0 調校記錄寫入 /usd/stupid_tune.csv，LemLib 寫入 /usd/lemlib_tune.csv。' },
        { q: '想喺 stuPID.drive 之後改用鎖死角度（例如鎖 90°），要先叫咩？', choices: ['stuPID.set_target_heading(90)', 'stuPID.set_drive_slew(90)', 'chassis.calibrate()', 'wallReset'], answer: 0, explain: '預設跟開始時實際角度；要鎖死指定角度先叫 stuPID.set_target_heading()。' },
        { q: 'stuPID.swing 喺 StuLib 1.0.0 用邊套 PID 同煞車模式？', choices: ['set_swing_constants（冇設用 turn），鎖定邊用 HOLD', '一定要跟 heading PID', '鎖定邊用 COAST', '唔支援單邊擺轉'], answer: 0, explain: '獨立 set_swing_constants，擺轉期間鎖定邊自動 HOLD，完咗還原。' },
        { q: 'getRealPose(0, 18.7, dist_right) 省略第 4 個參數 side 會點計？', choices: ['編譯失敗', '永遠當 +1', '按當刻 chassis.getPose().theta ＋感應器安裝方向自動判斷 +1/-1', '隨機揀'], answer: 2, explain: '預設 side=0 自動由車頭角度＋安裝方向計北/東 +1、南/西 -1；亦支援傳 +1/-1 覆寫。' },
        { q: '車頭朝 0°（北 +Y）時，dist_left 朝邊個方向？', choices: ['東 (+1)', '西 (-1)', '北 (+1)', '南 (-1)'], answer: 1, explain: '面向北（0°）時左邊係西（-X，即 -1），右邊先係東（+1）。' },
        { q: 'getRealPose 預設超過幾多吋會拒絕今次修正？點改上限？', choices: ['6 吋；用 setMaxModDistance(吋數)', '1 吋；唔可以改', '6 吋；照修一半 6 吋', '50 吋；改 theme.cpp'], answer: 0, explain: '預設 6 吋超過就拒絕並回傳 expected，上限用 setMaxModDistance() 獨立調整。' },
        { q: 'stulib::LiftSys 設 alwaysCoast(true) 之後，auton 嘅 moveTo() 會唔會變 coast？', choices: ['會，全部變 coast', '唔會，手動先 COAST，閉環 moveTo/hold 仍然 HOLD', '只限上升', '會令馬達反轉'], answer: 1, explain: 'alwaysCoast 只影響手動控制，閉環 moveTo／hold 繼續 HOLD + FF。' },
        { q: '練習場開 PID 頁之後想暫時用手掣推返部車去起點，撳 Brain 邊粒掣？', choices: ['Print', 'Manual', 'Reset', '關機重開'], answer: 1, explain: '撳 Manual（顯示 Manual*）即可暫時恢復手控，再撳一下繼續測 PID。' }
    ];

    const bankZhHard = [
        { q: 'turn(90) 實際停喺 88°，跟住直接 stuPID.drive(24)（冇叫 set_target_heading）會點行？', choices: ['強行修正返 90°', '保持約 88° 直行', '自動歸零去 0°', '即刻超時'], answer: 1, explain: '預設鎖開始嗰刻嘅實際角度，避免突然大轉；要鎖 90° 先叫 set_target_heading(90)。' },
        { q: '叫咗 stuPID.set_target_heading(90) 之後連續兩句 drive，但開始時車頭實際喺 70°（差 20°），會點？', choices: ['即刻暴力甩去 90°', '觸發 >10° 安全保護，保持當刻 70°', '程式當機', '自動改成 turn'], answer: 1, explain: '開始時差超過 10° 或外力推偏 >5° 都會改為保持當刻角度。' },
        { q: 'stuPID.set_target_heading(90) 幾時會自動解除？', choices: ['行完第一次 drive 就解除', '做過 turn／swing／LemLib 動作／setPose 改角度／reset_pid 或取消先解除', '永遠唔會解除', '每次 delay 100ms 解除'], answer: 1, explain: '連續多次 drive 都會保持鎖定，直到做其他轉向／LemLib 動作／改角度／reset_pid 或取消。' },
        { q: '點解 StuLib 嘅 stuPID.drive 只對前進力套用 slew？', choices: ['慳電', '令左右一齊加速、heading 修正即刻生效，起步唔推歪', '因為唔支援煞車', '只為咗配合 X-drive'], answer: 1, explain: '先對前進力做 slew 再疊加 heading 修正並按比例縮放，起步筆直又保留全速鎖向力。' },
        { q: 'async moveToPose(..., 3000) 之前行過一個 500ms 嘅 stuPID.turn，跟住叫 stuPID.waitUntilDone() 會唔會喺 900ms 被截停？', choices: ['會，因為沿用上一個 ezPID timeout', '唔會，waitUntilDone 改睇正在行嗰個動作自己嘅 timeout + 400ms', '一定會永遠卡死', '會跳過 moveToPose'], answer: 1, explain: 'waitUntilDone() 跟蹤當前動作自己嘅 deadline（包括 LemLib 動作）。' },
        { q: 'moveToPose 設 maxSpeed = 40，入目標 7.5″ 範圍內速度會唔會突然升到 60？', choices: ['會，原版最低 60', '唔會，近目標尊重呼叫者設嘅 maxSpeed', '會變 127', '會變 0'], answer: 1, explain: '近目標 approach clamp 唔會高過呼叫時設嘅 maxSpeed。' },
        { q: 'moveToPose 觸發 lateralSmallExit 之後，幾時可以跳過剩餘 lateralLargeExit 等待？', choices: ['永遠唔得', '離目標 <0.7″ 而且近乎停定（每 10ms <0.03″）', '離目標 <10″', '淨係 moveToPoint 先得'], answer: 1, explain: '夠近兼幾乎停定就提早收尾，節省約 0.14s 而唔犧牲準確度。' },
        { q: '由 -90° 打算重設成新座標系 theta = 0，想用 3 參數 getRealPose 應該點寫？', choices: ['直接喺同一句 setPose(getRealPose(...), 0)', '先改角度（wallReset(...,0) 或先 setPose 改 theta），再叫 3 參數 getRealPose', '唔可以用 3 參數', '先關閉 IMU'], answer: 1, explain: 'C++ 會先執行 getRealPose 先再執行外層 setPose；未改 theta 前佢會按舊角度 -90° 計。' },
        { q: '開局擺車打斜 120°，扭正行 wallReset(\'x\', -30, 0, 800) 之後再叫 getRealPose(0, 17.6, dist_left)，side 會自動計成幾多？', choices: ['受 120° 影響計錯', '-1（因為 wallReset 已將 theta 寫做 0°，左感應器朝西）', '+1', '返回 SKEW'], answer: 1, explain: 'wallReset 撞實後已將 chassis theta 寫做 0°，所以即刻叫 3 參數 getRealPose 就準確。' },
        { q: 'getRealPose 讀到距離 150 mm（約 5.9″），感應器信心值回 0，會唔會被當成 CONF 失敗？', choices: ['會，一定要 ≥10', '唔會，200 mm 內 V5 距離感應器唔提供信心值，自動跳過 conf 檢查', '會當 N/A', '會當 FAR'], answer: 1, explain: '200 mm 以上先檢查 conf（60″ 內 ≥10、60″ 外 ≥30）。' },
        { q: '點解 getRealPose 呼叫前要先停定車？', choices: ['因為要讀 Dash 慢 filter', '因為會即場隔 20ms 連讀 5 次取中位數（約 80ms），郁緊會讀到 5 個唔同位置', '因為唔停車會紅 mon', '因為要等 5 秒'], answer: 1, explain: '停定車讀 5 次取中位數可以掉走單次爆數又唔會被舊數拖慢。' },
        { q: 'Brain 畫面（Dash／PID 頁／動畫）喺 StuLib 1.0.0 由邊個 task 更新？', choices: ['每個 task 都可以隨便叫 lv_*', '全部由 LVGL 自己嘅單一 task（ui_pages::begin）更新；其他 task 唔好直接叫 lv_*', '由 opcontrol 每 20ms 畫', '由 telemetry_fn 更新'], answer: 1, explain: '單一 LVGL task 消除跨 task 改畫面嘅風險；uiTask_fn 只負責手掣三行。' },
        { q: 'initialize() 完咗之後，/usd/boot_debug.log 點樣寫卡？', choices: ['每次 log 都阻塞主程式寫卡', '改由低優先背景 task 約 0.1 秒內寫卡，唔會拖慢斷線恢復', '唔再寫任何 log', '改寫去手掣'], answer: 1, explain: '開機階段同步寫卡方便查 boot crash，initialize() 後自動轉背景寫入。' },
        { q: 'setMaxModDistance(12) 設完之後，有效範圍同時間係？', choices: ['只影響下一次呼叫', '4 個距離感應器共用，一直有效直到再改或重開程式（0／負數忽略）', '只影響 dist_front', '換 auton 自動變返 6'], answer: 1, explain: '想局部放寬記得用完改返 setMaxModDistance(6)。' },
        { q: '同一個馬達 port 已經喺 leftMotors 宣告咗，可唔可以再另外宣告一個 pros::Motor 讀溫度？', choices: ['可以', '唔可以，會搶 reverse 同 encoder；讀溫應該用 MotorGroup::get_temperature(index)', '只可以喺 auton 咁寫', '一定要咁寫'], answer: 1, explain: '禁止重複宣告同一 port，dash_config 用 MotorGroup 嘅 index 讀溫。' },
        { q: 'stulib::LiftSys::moveTo("mid", 60, true, 600) 嘅 60 代表咩？', choices: ['60 度', '今次移動最高電壓限 60（唔會超過 gains maxV），到位轉 Hold 恢復正常上限', '60 秒', '60% 齒比'], answer: 1, explain: '限速版 moveTo 只限制該次移動嘅最高電壓。' }
    ];

    const bankEnEasy = [
        { q: 'What does StuLib stand for?', choices: ['Student Centred Library', 'Static Tuning Library', 'Single Thread Utility Lib', 'Standard Tracking Lib'], answer: 0, explain: 'StuLib = Student Centred Library, evolved from legacy EzLib.' },
        { q: 'What unit does stuPID.drive() use?', choices: ['Motor degrees', 'Inches', 'Centimeters', 'Milliseconds'], answer: 1, explain: 'stuPID.drive uses inches; measure with controller menu 1 (D:).' },
        { q: 'What does stuPID.turn() target?', choices: ['Relative angle delta', 'Absolute heading (0° = +Y, CW positive)', 'Radians', 'Motor revolutions'], answer: 1, explain: 'Uses LemLib absolute heading in degrees.' },
        { q: 'Where do StuLib 1.0.0 headers live?', choices: ['include/ezlib/', 'include/stulib/', 'include/pros/stulib/', 'src/customs/'], answer: 1, explain: 'All library headers live under include/stulib/.' },
        { q: 'Correct initialize() boot order?', choices: ['stu_init::begin → calibrate → PID/Lift → finish', 'finish before calibrate', 'Only chassis.calibrate', 'Call inside opcontrol'], answer: 0, explain: 'begin → auton_select::init → calibrate → PID/Lift → finish.' },
        { q: 'How are PIDs structured in StuLib 1.0.0?', choices: ['Shared between moveToPose and stuPID', 'Split: LemLib uses ControllerSettings, stuPID uses set_*_constants', 'LemLib only', 'No PID'], answer: 1, explain: 'Split PID keeps short moves and long curves from fighting each other.' },
        { q: 'In stuPID.drive(24, 1500, {100}), what is 1500?', choices: ['Max speed', 'Timeout in milliseconds', 'kP', 'early_exit'], answer: 1, explain: 'Order is (goal, timeout, params, async).' },
        { q: 'Recommended PID tuning order?', choices: ['head → drive → turn', 'turn → drive → head', 'drive → head → turn', 'All at once'], answer: 1, explain: 'Stabilize turn first, then drive, then heading hold.' },
        { q: 'Which SD CSV does the stuPID tuner write to?', choices: ['/usd/ezpid_tune.csv', '/usd/stupid_tune.csv', '/usd/pid.txt', '/usd/auton.csv'], answer: 1, explain: 'stuPID writes /usd/stupid_tune.csv; LemLib writes /usd/lemlib_tune.csv.' },
        { q: 'How do you lock a specific heading across consecutive stuPID.drive() calls?', choices: ['stuPID.set_target_heading(angle)', 'stuPID.set_drive_slew(angle)', 'chassis.calibrate()', 'wallReset'], answer: 0, explain: 'Default holds start heading; set_target_heading() locks a target.' },
        { q: 'How does stuPID.swing behave in StuLib 1.0.0?', choices: ['Uses set_swing_constants (fallback turn PID) and HOLD brake on locked side', 'Always uses heading PID', 'Locked side coasts', 'Not supported'], answer: 0, explain: 'Dedicated swing PID plus HOLD brake during swing, restored afterward.' },
        { q: 'What happens when you omit the 4th arg `side` in getRealPose(0, 18.7, dist_right)?', choices: ['Does not compile', 'Always uses +1', 'Auto-infers +1 (N/E) or -1 (S/W) from chassis.getPose().theta + sensor mount', 'Random'], answer: 2, explain: 'Default side=0 auto-infers from current heading + mount; explicit +1/-1 overrides.' },
        { q: 'At heading 0° (facing North +Y), which direction does dist_left face?', choices: ['East (+1)', 'West (-1)', 'North (+1)', 'South (-1)'], answer: 1, explain: 'Facing North, left is West (-X → -1) and right is East (+X → +1).' },
        { q: 'Default max offset for getRealPose and how to change it?', choices: ['6 in; setMaxModDistance(inches)', '1 in; fixed', '6 in; clamps to ±6 in', '50 in; theme.cpp'], answer: 0, explain: 'Beyond the limit (default 6") it rejects the reset and returns expected.' },
        { q: 'With alwaysCoast(true) on stulib::LiftSys, does auton moveTo() coast?', choices: ['Yes, everything coasts', 'No, only manual coasts; closed-loop moveTo/hold still HOLD', 'Only raising', 'Reverses motors'], answer: 1, explain: 'Closed-loop moveTo/hold always keep HOLD + feedforward.' },
        { q: 'How do you temporarily drive the bot back during a PID tuner session?', choices: ['Print', 'Tap Manual on Brain', 'Reset', 'Reboot'], answer: 1, explain: 'Manual (Manual*) restores driver sticks without leaving the tuner.' }
    ];

    const bankEnHard = [
        { q: 'turn(90) settles at 88°, then you call stuPID.drive(24) without set_target_heading. What heading does it hold?', choices: ['Forces back to 90°', 'Holds ~88° (actual start heading)', 'Resets to 0°', 'Times out'], answer: 1, explain: 'Default holds actual start heading; call set_target_heading(90) to force 90°.' },
        { q: 'After set_target_heading(90), robot starts at 70° (20° off) before drive(). What happens?', choices: ['Violently snaps to 90°', 'Triggers >10° guard and holds current 70°', 'Crashes', 'Switches to turn'], answer: 1, explain: 'If >10° off or turned >5° externally, drive falls back to current heading.' },
        { q: 'When is set_target_heading() cleared?', choices: ['After the first drive', 'On turn, swing, LemLib motion, setPose heading change, reset_pid, or cancel', 'Never', 'Every 100 ms'], answer: 1, explain: 'Consecutive drives stay locked until another turn/motion/heading change/reset.' },
        { q: 'Why does stuPID.drive apply slew to forward power only?', choices: ['Saves battery', 'Ramps both sides evenly so heading correction acts immediately without launch pull', 'Disables braking', 'X-drive only'], answer: 1, explain: 'Forward-only slew + proportional arcade scaling prevents skewed launches.' },
        { q: 'After a 500 ms stuPID.turn, you run async moveToPose(..., 3000) then stuPID.waitUntilDone(). Does it cut off at 900 ms?', choices: ['Yes', 'No, waitUntilDone tracks the running motion\'s own timeout + 400 ms', 'Hangs forever', 'Skips moveToPose'], answer: 1, explain: 'waitUntilDone follows the active motion\'s deadline (including LemLib moves).' },
        { q: 'With maxSpeed = 40 on moveToPose, does speed jump to 60 inside 7.5"?', choices: ['Yes, stock floor is 60', 'No, approach respects the caller\'s maxSpeed', 'Jumps to 127', 'Drops to 0'], answer: 1, explain: 'Near-target approach never exceeds the requested maxSpeed.' },
        { q: 'After lateralSmallExit fires in moveToPose, when can it skip the rest of lateralLargeExit?', choices: ['Never', 'Within 0.7" and nearly stopped (<0.03" per 10 ms)', 'Within 10"', 'moveToPoint only'], answer: 1, explain: 'Cuts settle tail time when already parked on target.' },
        { q: 'You turned to -90° and want to re-zero to a new theta=0 frame using 3-arg getRealPose. Correct order?', choices: ['Same line setPose(getRealPose(...), 0)', 'Update theta first (wallReset(...,0) or setPose theta), then call 3-arg getRealPose', 'Cannot use 3-arg', 'Disable IMU'], answer: 1, explain: 'C++ evaluates getRealPose before the outer setPose; update theta first.' },
        { q: 'Started angled at 120°, aligned and ran wallReset(\'x\', -30, 0, 800), then getRealPose(0, 17.6, dist_left). What side is inferred?', choices: ['Wrong due to 120°', '-1 (wallReset already set theta to 0°, left sensor faces West)', '+1', 'SKEW'], answer: 1, explain: 'wallReset updates theta to 0°, so 3-arg getRealPose immediately infers West (-1).' },
        { q: 'Distance sensor reads 150 mm (~5.9") with confidence 0. Does getRealPose fail with CONF?', choices: ['Yes, needs ≥10', 'No, V5 sensors report no confidence under 200 mm so the check is skipped', 'N/A', 'FAR'], answer: 1, explain: 'Confidence is only checked beyond 200 mm (≥10 within 60", ≥30 beyond 60").' },
        { q: 'Why must the robot stop before calling getRealPose?', choices: ['Slow Dash filter', 'It takes 5 fresh samples 20 ms apart (~80 ms) for median; moving reads 5 positions', 'Red screen otherwise', 'Waits 5 seconds'], answer: 1, explain: '5 fresh samples reject spikes while staying accurate only when stationary.' },
        { q: 'Which task updates Brain LVGL screens in StuLib 1.0.0?', choices: ['Any task may call lv_*', 'Exclusively LVGL\'s own single task (ui_pages::begin); never call lv_* elsewhere', 'opcontrol every 20 ms', 'telemetry_fn'], answer: 1, explain: 'Single-task LVGL avoids cross-task UI races; uiTask_fn handles controller lines only.' },
        { q: 'How does /usd/boot_debug.log write after initialize()?', choices: ['Blocks main task on every line', 'Low-priority async background writer (~0.1 s flush)', 'Disabled', 'Prints to controller'], answer: 1, explain: 'Synchronous during boot to catch boot crashes, async afterward.' },
        { q: 'What is the scope and lifetime of setMaxModDistance(12)?', choices: ['Next call only', 'Shared by all 4 distance sensors until changed again or restart (≤0/NaN ignored)', 'dist_front only', 'Resets per auton'], answer: 1, explain: 'Restore setMaxModDistance(6) after a single wide-tolerance reset.' },
        { q: 'Can you declare a second pros::Motor on a leftMotors port just to read temperature?', choices: ['Yes', 'No, it fights reverse/encoder; use MotorGroup::get_temperature(index)', 'In auton only', 'Required'], answer: 1, explain: 'Never dual-declare the same smart port.' },
        { q: 'In stulib::LiftSys::moveTo("mid", 60, true, 600), what is 60?', choices: ['60 degrees', 'Max voltage cap (0–127) for this move only; Hold restores normal cap', '60 seconds', '60% gear ratio'], answer: 1, explain: 'Speed-limited moveTo caps voltage for that move without weakening Hold.' }
    ];

    let difficulty = localStorage.getItem('stulib-quiz-diff') || 'easy';
    let session = [], idx = 0, score = 0, answered = false;

    const shuffle = (arr) => {
        const a = arr.slice();
        for (let i = a.length - 1; i > 0; i--) {
            const j = Math.floor(Math.random() * (i + 1));
            [a[i], a[j]] = [a[j], a[i]];
        }
        return a;
    };

    function setProgress(text, ratio) {
        progLabel.textContent = text;
        progFill.style.width = `${Math.round(Math.max(0, Math.min(1, ratio)) * 100)}%`;
    }

    function showIntro() {
        const bank = isEn
            ? (difficulty === 'hard' ? bankEnHard : bankEnEasy)
            : (difficulty === 'hard' ? bankZhHard : bankZhEasy);
        setProgress(isEn ? 'Ready' : '準備開始', 0);
        stage.innerHTML = `
            <p style="margin-bottom:14px;color:var(--text-muted);">${
                isEn
                    ? `${difficulty === 'hard' ? 'Hard' : 'Easy'} · ${bank.length} questions on StuLib 1.0.0 (pass ≥90%).`
                    : `${difficulty === 'hard' ? '困難' : '容易'} · 共 ${bank.length} 題 StuLib 1.0.0 實戰題（≥90% 及格）。`
            }</p>
            <div class="quiz-controls">
                <select id="quiz-diff" class="quiz-select" aria-label="${isEn ? 'Difficulty' : '難度'}">
                    <option value="easy" ${difficulty === 'easy' ? 'selected' : ''}>${isEn ? 'Easy' : '容易'}</option>
                    <option value="hard" ${difficulty === 'hard' ? 'selected' : ''}>${isEn ? 'Hard' : '困難'}</option>
                </select>
                <button type="button" id="quiz-start" class="btn btn-primary">${isEn ? 'Start Quiz' : '開始測驗'}</button>
            </div>
        `;
        stage.querySelector('#quiz-diff').addEventListener('change', (e) => {
            difficulty = e.target.value === 'hard' ? 'hard' : 'easy';
            localStorage.setItem('stulib-quiz-diff', difficulty);
            showIntro();
        });
        stage.querySelector('#quiz-start').addEventListener('click', () => {
            session = shuffle(bank).map((item) => {
                const order = shuffle(item.choices.map((_, i) => i));
                return { q: item.q, choices: order.map((k) => item.choices[k]), answer: order.indexOf(item.answer), explain: item.explain };
            });
            idx = 0; score = 0;
            renderQ();
        });
    }

    function renderQ() {
        answered = false;
        const item = session[idx];
        const total = session.length;
        setProgress(isEn ? `Question ${idx + 1} / ${total}` : `第 ${idx + 1} / ${total} 題`, idx / total);
        stage.innerHTML = `
            <p class="quiz-q">${item.q}</p>
            <div class="quiz-opts"></div>
            <p class="quiz-fb" id="q-fb"></p>
            <button type="button" id="q-next" class="btn btn-primary" disabled>${
                idx === total - 1 ? (isEn ? 'See Results' : '查看成績') : (isEn ? 'Next' : '下一題')
            }</button>
        `;
        const opts = stage.querySelector('.quiz-opts');
        const fb = stage.querySelector('#q-fb');
        const next = stage.querySelector('#q-next');
        item.choices.forEach((c, i) => {
            const b = document.createElement('button');
            b.type = 'button';
            b.className = 'quiz-opt';
            b.textContent = `${String.fromCharCode(65 + i)}. ${c}`;
            b.addEventListener('click', () => {
                if (answered) return;
                answered = true;
                const ok = i === item.answer;
                if (ok) score++;
                opts.querySelectorAll('.quiz-opt').forEach((el, j) => {
                    el.disabled = true;
                    if (j === item.answer) el.classList.add('correct');
                    if (j === i && !ok) el.classList.add('wrong');
                });
                fb.className = `quiz-fb ${ok ? 'ok' : 'bad'}`;
                fb.textContent = (ok ? (isEn ? 'Correct! ' : '答啱！') : (isEn ? 'Not quite. ' : '答錯：')) + item.explain;
                next.disabled = false;
                setProgress(isEn ? `Question ${idx + 1} / ${total}` : `第 ${idx + 1} / ${total} 題`, (idx + 1) / total);
            });
            opts.appendChild(b);
        });
        next.addEventListener('click', () => {
            if (idx < total - 1) { idx++; renderQ(); } else renderResult();
        });
    }

    function renderResult() {
        const total = session.length;
        const pct = Math.round((score / total) * 100);
        const pass = score / total >= 0.9;
        setProgress(isEn ? `Finished: ${score}/${total}` : `完成：${score}/${total}`, 1);
        stage.innerHTML = `
            <h3 style="margin-top:0;">${score} / ${total} (${pct}%)</h3>
            <p style="font-weight:700;color:${pass ? '#059669' : '#d97706'};">${
                pass
                    ? (isEn ? 'Passed (≥90%) — ready for StuLib!' : '及格（≥90%）——熟用 StuLib！')
                    : (isEn ? 'Below 90% — review the chapters above and retry.' : '未達 90% —— 建議重溫相關章節再試。')
            }</p>
            <button type="button" id="q-retry" class="btn btn-primary">${isEn ? 'Try Again' : '再試一次'}</button>
        `;
        stage.querySelector('#q-retry').addEventListener('click', showIntro);
    }

    showIntro();
})();
