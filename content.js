console.log("[Persona Dice] Content Script Loaded!");

// 테스트 버튼 생성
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

    // 1. 플롯 정보 추출
    const context = TagExtractor.getPlotContext();

    // 2. 세계관 분류
    const world = WorldResolver.resolve(context.resolvedTags, context.source);

    console.log("[Persona Dice] Context:", context);
    console.log("[Persona Dice] World:", world);

    // 3. UI 열기
    ProfileUI.open(context, world);
});

// 웹페이지에 버튼 추가
document.body.appendChild(button);