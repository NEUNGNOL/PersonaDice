
console.log("[Persona Dice] Content Script Loaded!");

// 현재 플롯 정보 분석 및 저장
function capturePlotContext() {

    if (!TagExtractor.getPlotId()) {
        return null;
    }

    const context = TagExtractor.getPlotContext();

    const world = WorldResolver.resolve(
        context.resolvedTags,
        context.source
    );

    PlotContextStore.savePlot(context, world);

    return {
        context: context,
        world: world
    };
}

// 플롯 및 대화방에 따른 정보 반환
function getCurrentContext() {

    // 1. 플롯 상세 페이지
    const plotData = capturePlotContext();

    if (plotData) {
        return plotData;
    }

    // 2. 대화방 페이지
    const roomId = PlotContextStore.getRoomId();

    if (roomId) {

        const savedRoom = PlotContextStore.getRoom(roomId);

        if (savedRoom) {

            return {
                context: savedRoom.context,
                world: savedRoom.world
            };
        }

        // 연결 정보가 없는 대화방
        const latest = PlotContextStore.getLatest();

        if (latest && window.confirm(
            "최근 방문한 플롯의 세계관 정보를 " +
            "현재 대화방에 적용하시겠습니까?"
        )) {

            PlotContextStore.bindRoom(
                roomId,
                latest
            );

            return {
                context: latest.context,
                world: latest.world
            };
        }
    }

    // 3. 플롯 정보가 없는 경우 기본 생성
    const context = {
        plotId: null,
        tags: [],
        keywords: [],
        resolvedTags: [],
        source: "none"
    };

    return {
        context: context,
        world: WorldResolver.resolve([], "none")
    };
}

// 플롯 페이지에서 이동하기 전 정보 저장
document.addEventListener("click", event => {

    if (!(event.target instanceof Element)) {
        return;
    }

    // Persona Dice 자체 UI는 제외
    if (event.target.closest(
        "#persona-dice-panel, #persona-dice-test"
    )) {
        return;
    }

    if (!event.target.closest(
        'a, button, [role="button"]'
    )) {
        return;
    }

    // 플롯 상세 페이지에서만 저장
    const captured = capturePlotContext();

    if (!captured) {
        return;
    }

    // 목적지 대화방을 확인할 수 있다면 직접 연결
    const link = event.target.closest("a[href]");

    if (link) {

        const url = new URL(
            link.href,
            location.href
        );

        if (url.origin !== location.origin) {
            return;
        }

        const roomId = PlotContextStore.getRoomId(
            url.pathname
        );

        if (roomId) {

            PlotContextStore.bindRoom(
                roomId,
                {
                    ...captured,
                    plotId: captured.context.plotId,
                    savedAt: Date.now()
                }
            );
        }
    }

}, true);

// Persona Dice 버튼 생성
const button = document.createElement("button");

button.id = "persona-dice-test";
button.textContent = "🎲 Persona Dice";

// 버튼 스타일 설정
Object.assign(button.style, {
    position: "fixed",
    bottom: "24px",
    right: "24px",
    zIndex: "99999",
    padding: "12px 20px",
    borderRadius: "12px",
    backgroundColor: "#9473D4",
    color: "#FFFFFF",
    border: "none",
    cursor: "pointer"
});

button.addEventListener("click", () => {

    // UI가 열려 있다면 닫기
    if (ProfileUI.panel) {
        ProfileUI.close();
        return;
    }

    // 현재 페이지에 맞는 정보 가져오기
    const { context, world } = getCurrentContext();

    console.log("[Persona Dice] Context:", context);
    console.log("[Persona Dice] World:", world);

    // UI 열기
    ProfileUI.open(context, world);
});

// 웹페이지에 버튼 추가
document.body.appendChild(button);
