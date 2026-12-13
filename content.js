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

// 클릭 이벤트 등록
button.addEventListener("click", () => {

    // 1. 플롯 데이터 추출
    const context = TagExtractor.getPlotContext();

    // 2. 세계관 분류
    const world = WorldResolver.resolve(context.tags);

    // 3. 분석 결과 출력
    console.log("[Persona Dice] Plot Context:", context);
    console.log("[Persona Dice] World Context:", world);

    // 4. 테스트용 결과 표시
    alert(
        "감지된 해시태그:\n" +
        context.tags.join(", ") +

        "\n\n시대적 배경:\n" +
        world.background +

        "\n\n특수 세계관:\n" +
        (world.settings.join(", ") || "없음") +

        "\n\n서사적 소재:\n" +
        (world.themes.join(", ") || "없음") +

        "\n\n배경 충돌: " +
        (world.hasConflict ? "있음" : "없음")
    );
});

// 웹페이지에 버튼 추가
document.body.appendChild(button);