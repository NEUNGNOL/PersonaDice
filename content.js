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

    // 1. 해시태그 추출
    const context = TagExtractor.getPlotContext();

    // 2. 세계관 분류
    const world = WorldResolver.resolve(context.tags);

    // 3. 랜덤 프로필 생성
    const profile = ProfileGenerator.generate(
        world,
        "여성",
        {
            mode: "fixed",
            value: 25
        }
    );

    // 4. 테스트 결과 출력
    console.log("[Persona Dice] Plot:", context);
    console.log("[Persona Dice] World:", world);
    console.log("[Persona Dice] Profile:", profile);

    alert(
        JSON.stringify(profile, null, 2)
    );
});

// 웹페이지에 버튼 추가
document.body.appendChild(button);